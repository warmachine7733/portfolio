import { chatConfig } from "./config";
import type { ProfileData, RetrievedSection } from "./types";

const synonyms: Record<string, string[]> = {
  react: ["frontend", "typescript", "javascript", "ui"],
  node: ["nodejs", "backend", "express", "full stack"],
  nodejs: ["node", "backend", "express"],
  stack: ["skills", "technology", "technologies", "tools"],
  technologies: ["skills", "stack", "tools", "framework"],
  experience: ["career", "employment", "worked", "work"],
  projects: ["project", "built", "work"],
  dte: ["digital engineering", "ntt", "paymentus"],
  industry: ["industries", "domains", "banking", "payments", "telecom", "enterprise"],
  industries: ["industry", "domains", "banking", "payments", "telecom", "enterprise"],
  date: ["year", "when", "duration", "from", "to"],
  medium: ["article", "articles", "post", "posts", "blog", "blogs", "published", "writing"],
  article: ["medium", "post", "posts", "blog", "blogs", "written", "writing"],
  post: ["medium", "article", "articles", "blog", "blogs", "published"],
};

const stopWords = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "do", "does", "did",
  "has", "have", "had", "what", "which", "who", "when", "where", "why", "how",
  "tell", "please", "me", "him", "his", "he", "she", "it", "today", "current",
  "for", "from", "of", "on", "at", "to", "with", "about", "and", "or", "in", "under",
  "they", "them", "those", "these", "any", "all", "can", "could", "should", "would",
  "more", "else", "same", "other", "one", "ones",
]);

const tokenize = (text: string): string[] =>
  text.toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/^\.+|\.+$/g, ""))
    .filter((token) => token.length > 1 && !stopWords.has(token));

export const precheckQuestion = (question: string): { allowed: boolean; reason?: string } => {
  const trimmed = question.trim();
  if (!trimmed) return { allowed: false, reason: "Please enter a question." };
  if (trimmed.length > chatConfig.maxInputLength) {
    return { allowed: false, reason: `Please keep your question under ${chatConfig.maxInputLength} characters.` };
  }
  // Scope is enforced by retrieval against the portfolio evidence, not by question keywords.

  return { allowed: true };
};

export const retrieveSections = (
  question: string,
  data: ProfileData,
  conversationContext = "",
  retainedEvidence: RetrievedSection[] = [],
): RetrievedSection[] => {
  const rawQuestionTokens = new Set(tokenize(question));
  const questionTokens = new Set(rawQuestionTokens);
  const expandSynonyms = (tokens: Set<string>) => {
    for (const token of [...tokens]) {
      for (const synonym of synonyms[token] || []) tokens.add(synonym);
    }
    return tokens;
  };
  expandSynonyms(questionTokens);

  const requiresConcreteEvidence = /(experience\s+(with|in)|skill|technolog|stack|worked\s+with|good at|strong at|knowledge of|project|article|post|blog|medium)/i.test(question);
  const genericEvidenceTerms = new Set([
    "prateek", "experience", "career", "employment", "worked", "work", "professional",
    "skills", "skill", "language", "programming", "technology", "technologies",
    "framework", "frameworks", "tool", "tools", "stack",
  ]);
  const subjectTokens = [...rawQuestionTokens].filter((token) =>
    !genericEvidenceTerms.has(token) && !["primary", "secondary", "main"].includes(token),
  );
  const equivalentToken = (left: string, right: string) =>
    left === right
    || (left.length > 3 && left.endsWith("s") && left.slice(0, -1) === right)
    || (right.length > 3 && right.endsWith("s") && right.slice(0, -1) === left);
  const hasUnknownSubject = subjectTokens.length > 0 && !data.sections.some((section) => {
    const sectionTokens = new Set(tokenize(`${section.category} ${section.text} ${section.keywords.join(" ")}`));
    return subjectTokens.some((token) => [...sectionTokens].some((sectionToken) => equivalentToken(token, sectionToken)));
  });
  const scoreSection = (section: RetrievedSection["section"], tokens: Set<string>): number => {
    const haystack = `${section.category} ${section.text} ${section.keywords.join(" ")}`.toLowerCase();
    const sectionTokens = new Set(tokenize(haystack));
    let score = 0;

    for (const token of tokens) {
      if (requiresConcreteEvidence && hasUnknownSubject && genericEvidenceTerms.has(token)) continue;
      const matches = [...sectionTokens].some((sectionToken) => equivalentToken(token, sectionToken))
        || (token.includes(" ") && haystack.includes(token));
      if (matches) score += section.keywords.some((keyword) =>
        tokenize(keyword).some((keywordToken) => equivalentToken(keywordToken, token)),
      ) ? 4 : 1;
    }

    return score;
  };

  const freshEvidence = data.sections
    .map((section) => ({ section, score: scoreSection(section, questionTokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (hasUnknownSubject && subjectTokens.length > 0 && freshEvidence.length === 0) {
    return [];
  }

  const freshKeywordMatch = data.sections.some((section) =>
    section.keywords.some((keyword) => {
      const keywordTokens = tokenize(keyword);
      return keywordTokens.some((token) => [...rawQuestionTokens].some((questionToken) => equivalentToken(token, questionToken)));
    }),
  );

  if (retainedEvidence.length === 0 || freshKeywordMatch) {
    return freshEvidence.slice(0, chatConfig.maxRetrievedSections);
  }

  const recentContext = conversationContext.split("\n").slice(-2).join(" ");
  const contextTokens = expandSynonyms(new Set(tokenize(recentContext)));
  const memoryEvidence = retainedEvidence
    .map((item) => ({
      section: item.section,
      score: scoreSection(item.section, questionTokens) * 2 + scoreSection(item.section, contextTokens),
    }))
    .sort((a, b) => b.score - a.score);

  const freshLimit = Math.min(freshEvidence.length, 3);
  const selected = [...freshEvidence.slice(0, freshLimit)];
  const selectedIds = new Set(selected.map(({ section }) => section.id));
  for (const item of memoryEvidence) {
    if (selected.length >= chatConfig.maxRetrievedSections) break;
    if (!selectedIds.has(item.section.id)) {
      selected.push(item);
      selectedIds.add(item.section.id);
    }
  }
  for (const item of freshEvidence) {
    if (selected.length >= chatConfig.maxRetrievedSections) break;
    if (!selectedIds.has(item.section.id)) {
      selected.push(item);
      selectedIds.add(item.section.id);
    }
  }

  return selected;
};

export const mergeEvidenceMemory = (
  current: RetrievedSection[],
  latest: RetrievedSection[],
): RetrievedSection[] => {
  const unique = new Map<string, RetrievedSection>();
  for (const item of [...latest, ...current]) {
    if (!unique.has(item.section.id)) unique.set(item.section.id, item);
  }
  return [...unique.values()].slice(0, chatConfig.maxRetrievedSections * 2);
};
