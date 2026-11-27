import React, { useEffect, useRef, useState } from "react";
import { chatConfig } from "./config";
import { OpenRouterChatError, streamPortfolioAnswer } from "./openrouter";
import { mergeEvidenceMemory, precheckQuestion, retrieveSections } from "./retrieval";
import type { ProfileData, RetrievedSection } from "./types";
import "./ChatWidget.css";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const suggestedQuestions = [
  "Tell me about Prateek.",
  "What is his technical stack?",
  "How much experience does he have?",
  "Tell me about his recent projects.",
];

const refusal = "I can only answer from the verified information available on Prateek's portfolio and resume.";

const renderAnswer = (text: string): React.ReactNode => {
  const cleanText = text.replace(/\s*\[source:[a-z0-9_-]+\]/gi, "");
  const lines = cleanText.split("\n").map((line) => line.trim()).filter(Boolean);
  const paragraphs: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length === 0) return;
    paragraphs.push(
      <ul className="chat-answer-list" key={`list-${paragraphs.length}`}>
        {listItems.map((item, index) => {
          return (
            <li key={index}>{item.replace(/^[-*•]\s*/, "")}</li>
          );
        })}
      </ul>,
    );
    listItems = [];
  };

  for (const line of lines) {
    if (/^[-*•]\s/.test(line)) {
      listItems.push(line);
      continue;
    }

    flushList();
    paragraphs.push(
      <p className="chat-answer-paragraph" key={`p-${paragraphs.length}`}>
        {line}
      </p>,
    );
  }

  flushList();
  return paragraphs;
};

const errorMessage = (error: OpenRouterChatError): string => {
  switch (error.kind) {
    case "missing-key": return "The portfolio assistant is temporarily unavailable because its API configuration is missing.";
    case "invalid-key": return "The portfolio assistant could not authenticate. Please try again later.";
    case "quota": return "The portfolio assistant has reached its free usage quota. Please try again later.";
    case "rate-limit": return "The portfolio assistant is receiving too many requests. Please wait and retry.";
    case "network": return "A network error occurred. Check your connection and retry.";
    case "model": return "The configured OpenRouter model is temporarily unavailable.";
    case "empty": return "The assistant did not produce an answer. Please retry.";
    default: return "The assistant could not answer that request. Please retry.";
  }
};

export const ChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "assistant", text: "Hi! I'm Prateek's portfolio chatbot. Ask me about his experience, technical skills, projects or professional background." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [evidenceMemory, setEvidenceMemory] = useState<RetrievedSection[]>([]);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [conversationContext, setConversationContext] = useState("");
  const messageEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const restoreInputFocus = useRef(false);

  useEffect(() => {
    if (!loading) {
      setElapsedSeconds(0);
      return;
    }

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);

    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!loading && restoreInputFocus.current) {
      inputRef.current?.focus();
      restoreInputFocus.current = false;
    }
  }, [loading]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const mobile = window.matchMedia("(max-width: 520px)");
    if (mobile.matches) document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [open]);

  const loadProfile = async (): Promise<ProfileData> => {
    if (profile) return profile;
    const response = await fetch("/data/profile.json", { cache: "force-cache" });
    if (!response.ok) throw new Error("Profile data unavailable");
    const data = await response.json() as ProfileData;
    const knowledgeResponse = await fetch("/data/external-knowledge.json", { cache: "no-store" });
    if (!knowledgeResponse.ok) throw new Error("External knowledge dataset unavailable");
    const externalKnowledge = await knowledgeResponse.json() as {
      sections: ProfileData["sections"];
    };

    data.sections = [...data.sections, ...externalKnowledge.sections];

    setProfile(data);
    return data;
  };

  const submitQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setInput("");
    setError(null);
    setLastQuestion(trimmed);
    const userId = Date.now();
    setMessages((current) => [...current, { id: userId, role: "user", text: trimmed }]);

    const precheck = precheckQuestion(trimmed);
    if (!precheck.allowed) {
      setMessages((current) => [...current, { id: userId + 1, role: "assistant", text: precheck.reason || refusal }]);
      inputRef.current?.focus();
      return;
    }

    restoreInputFocus.current = true;
    setLoading(true);
    try {
      const data = await loadProfile();
      const retrieved = retrieveSections(trimmed, data, conversationContext, evidenceMemory);
      if (retrieved.length > 0) {
        setEvidenceMemory((current) => mergeEvidenceMemory(current, retrieved));
      }

      const assistantId = userId + 2;
      setMessages((current) => [...current, { id: assistantId, role: "assistant", text: "" }]);
      const answer = await streamPortfolioAnswer(trimmed, retrieved, (chunk) => {
        setMessages((current) => current.map((message) =>
          message.id === assistantId ? { ...message, text: chunk } : message,
        ));
      }, conversationContext);

      setConversationContext((current) => [
        current,
        `Visitor: ${trimmed}`,
        `Assistant: ${answer}`,
      ].filter(Boolean).join("\n").slice(-2400));

      setMessages((current) => current.map((message) =>
        message.id === assistantId ? { ...message, text: answer } : message,
      ));
    } catch (caught) {
      const chatError = caught instanceof OpenRouterChatError
        ? caught
        : new OpenRouterChatError("unknown");
      setError(errorMessage(chatError));
      setMessages((current) => [...current, { id: userId + 2, role: "assistant", text: errorMessage(chatError) }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ id: Date.now(), role: "assistant", text: "Hi! I'm Prateek's portfolio chatbot. Ask me about his experience, technical skills, projects or professional background." }]);
    setError(null);
    setLastQuestion(null);
    setConversationContext("");
    setEvidenceMemory([]);
  };

  return (
    <div className={`chat-widget ${open ? "chat-open" : ""}`}>
      {open && (
        <section className="chat-window" role="dialog" aria-label="Prateek's portfolio chatbot">
          <header className="chat-header">
            <div className="chat-header-profile">
              <span className="chat-header-avatar" aria-hidden="true">
                <img src="/linux-mark.svg" alt="" />
              </span>
              <div>
                <p className="chat-status">portfolio@terminal:~</p>
                <p className="chat-subtitle"><span aria-hidden="true" /> Online · portfolio assistant</p>
              </div>
            </div>
            <div className="chat-header-actions">
              <span className="terminal-window-controls" aria-hidden="true"><i /><i /><i /></span>
              <button type="button" className="chat-icon-button" onClick={clearChat} aria-label="Clear chat" title="Clear chat">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 10v6M14 10v6"/></svg>
              </button>
              <button type="button" className="chat-icon-button" onClick={() => setOpen(false)} aria-label="Minimize chat" title="Minimize chat">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>
              </button>
              <button type="button" className="chat-icon-button" onClick={() => setOpen(false)} aria-label="Close chat" title="Close chat">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
              </button>
            </div>
          </header>

          <div className="chat-messages" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`chat-message ${message.role}`}>
                {message.role === "assistant" ? renderAnswer(message.text) : message.text}
              </div>
            ))}
            {loading && (
              <div className="chat-message assistant chat-loading" aria-live="polite" aria-label={`Processing response, ${elapsedSeconds} seconds`}>
                <span className="chat-progress-ring" aria-hidden="true" />
                <span>Processing {elapsedSeconds}s</span>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          {(
            <div className="chat-suggestions" aria-label="Suggested questions">
              {suggestedQuestions.map((question) => (
                <button key={question} type="button" onClick={() => void submitQuestion(question)}>{question}</button>
              ))}
            </div>
          )}

          {error && lastQuestion && (
            <button type="button" className="chat-retry" onClick={() => void submitQuestion(lastQuestion)}>Retry</button>
          )}

          <form className="chat-compose" onSubmit={(event) => { event.preventDefault(); void submitQuestion(input); }}>
            <label htmlFor="chat-input" className="chat-visually-hidden">Message the Portfolio Chatbot</label>
            <textarea
              ref={inputRef}
              id="chat-input"
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void submitQuestion(input);
                }
              }}
              maxLength={chatConfig.maxInputLength}
              placeholder="Ask about Prateek's experience or projects"
              disabled={loading}
              autoComplete="off"
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">Send</button>
          </form>
        </section>
      )}

      <button
          type="button"
          className="chat-launcher"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-label={open ? "Close portfolio chatbot" : "Open portfolio chatbot"}
        >
          {open ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
          ) : <span className="chat-terminal-mark" aria-hidden="true">&gt;_</span>}
      </button>
    </div>
  );
};
