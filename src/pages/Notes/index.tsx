import React, { useEffect, useId, useMemo, useState } from "react";
import { Blog } from "../../data/blog.types";
import { CabinScene } from "../../scene";
import { GitHubActivity } from "../../features/github";
import "./Notes.css";

const BLOG_API_URL = "https://prateek-io-server.vercel.app/getBlogsFromDb";
const MEDIUM_URL = "https://medium.com/@prateekjena7733";
const FALLBACK_IMAGE = "/assets/notes/log-fallback.svg";
/** Cards shown before "Show all", one row as in the reference */
const VISIBLE = 3;

/**
 * Each article gets one #tag and an illustrated thumbnail, derived only from its real title.
 * Order matters: the first match wins ("react redux" is a Redux article).
 */
const TOPICS: { tag: string; test: RegExp; art: string }[] = [
  { tag: "redux", test: /\bredux\b/i, art: "/assets/notes/redux-flow.svg" },
  { tag: "tooling", test: /\bcli\b|\bwebpack\b|\bvite\b/i, art: "/assets/notes/cli-scaffold.svg" },
  { tag: "nodejs", test: /\bnode(\s?\.?\s?js)?\b|\btermux\b/i, art: "/assets/notes/node-termux.svg" },
  { tag: "react", test: /\breact\b|\bhoc\b|\bjsx\b/i, art: "/assets/notes/react-hoc.svg" },
];

const topicFor = (title: string) => TOPICS.find((t) => t.test.test(title));

const parseDate = (blog: Blog) => new Date(blog.isoDate || blog.pubDate);
const sortTime = (blog: Blog) => parseDate(blog).getTime() || 0;

const formatDate = (blog: Blog) => {
  const date = parseDate(blog);
  if (Number.isNaN(date.getTime())) return blog.pubDate;
  return date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
};

/** Topic illustration; otherwise the article's own Medium image, falling back to a generic illustration. */
const NoteThumb: React.FC<{ blog: Blog; art?: string }> = ({ blog, art }) => {
  const [failed, setFailed] = useState(!art && !blog.image);
  const src = art ?? (failed ? FALLBACK_IMAGE : blog.image);
  return (
    <span className="notes-card-thumb">
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        width={200}
        height={160}
        onError={() => setFailed(true)}
      />
    </span>
  );
};

const NoteCard: React.FC<{ blog: Blog; index: number }> = ({ blog, index }) => {
  const topic = topicFor(blog.title);
  return (
    <li className="notes-card" style={{ "--delay": `${index * 70}ms` } as React.CSSProperties}>
      <a href={blog.guid} target="_blank" rel="noopener noreferrer" className="notes-card-link">
        <NoteThumb blog={blog} art={topic?.art} />
        <span className="notes-card-body">
          <span className="notes-card-meta">
            {topic ? <span className="notes-card-tag">#{topic.tag}</span> : <span />}
            <time className="notes-card-date" dateTime={blog.isoDate}>
              {formatDate(blog)}
            </time>
          </span>
          <span className="notes-card-title">{blog.title}</span>
          <span className="notes-card-read">
            Read on Medium <span aria-hidden="true">→</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </span>
        </span>
      </a>
    </li>
  );
};

type Status = "loading" | "ready" | "error";


const NotesPage: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const listId = useId();

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    (async () => {
      try {
        const response = await fetch(BLOG_API_URL, { signal: controller.signal });
        if (!response.ok) throw new Error(`Failed to fetch blogs (${response.status})`);
        const data: Blog[] = await response.json();
        if (!Array.isArray(data)) throw new Error("Unexpected response");
        setBlogs([...data].sort((a, b) => sortTime(b) - sortTime(a)));
        setStatus("ready");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    })();
    return () => controller.abort();
  }, [attempt]);

  const shown = useMemo(() => (showAll ? blogs : blogs.slice(0, VISIBLE)), [blogs, showAll]);
  const hiddenCount = blogs.length - VISIBLE;

  const hero = (
    <div className="notes-hero">
      <h1 className="notes-title">
        Notes &amp; <span>Experiments</span>
      </h1>
      <p className="notes-tagline">
        <span aria-hidden="true">{"{"}</span> thoughts, builds, and things i&apos;m learning{" "}
        <span aria-hidden="true">{"}"}</span>
      </p>
      <p className="notes-intro">A space for technical notes, project write-ups and experiments.</p>
    </div>
  );

  return (
    <main id="main" className="page notes-page">
      <CabinScene variant="notes" className="notes-cabin">
        {hero}
      </CabinScene>

      <section className="container notes-github" aria-label="GitHub activity">
        <GitHubActivity variant="panel" className="notes-github-panel" />
      </section>

      <section className="container notes-latest" aria-labelledby="notes-latest-title">
        <div className="notes-head">
          <h2 id="notes-latest-title" className="notes-head-title">
            <svg className="notes-head-icon" viewBox="0 0 32 24" aria-hidden="true" focusable="false">
              <path
                d="M16 5.5C12.5 3 7.5 2.5 2.5 3.5v16c5-1 10-.5 13.5 2 3.5-2.5 8.5-3 13.5-2v-16c-5-1-10-.5-13.5 2zm0 0v16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
            Latest Notes
          </h2>
          <span className="notes-head-rule" aria-hidden="true" />
          <a href={MEDIUM_URL} target="_blank" rel="noopener noreferrer" className="notes-head-link">
            / all_notes <span aria-hidden="true">↗</span>
            <span className="sr-only"> on Medium (opens in a new tab)</span>
          </a>
        </div>

        {status === "loading" && (
          <div className="notes-grid" aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading articles</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="notes-skeleton" />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="notes-empty" role="alert">
            <p className="notes-empty-code">ERR · transmission lost</p>
            <p>Articles couldn't be loaded right now. You can read them all on Medium.</p>
            <div className="notes-empty-actions">
              <button type="button" className="btn btn-outline" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
              <a href={MEDIUM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open Medium <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        )}

        {status === "ready" && blogs.length === 0 && (
          <div className="notes-empty">
            <p className="notes-empty-code">LOG EMPTY</p>
            <p>No articles here yet. Everything I publish lands on Medium first.</p>
            <div className="notes-empty-actions">
              <a href={MEDIUM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open Medium <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        )}

        {status === "ready" && blogs.length > 0 && (
          <>
            <ul id={listId} className="notes-grid" aria-label="Articles on Medium">
              {shown.map((blog, i) => (
                <NoteCard key={blog._id} blog={blog} index={i >= VISIBLE ? i - VISIBLE : i} />
              ))}
            </ul>
            {hiddenCount > 0 && (
              <div className="notes-more">
                <button
                  type="button"
                  className="notes-more-btn"
                  aria-expanded={showAll}
                  aria-controls={listId}
                  onClick={() => setShowAll((v) => !v)}
                >
                  {showAll ? "Show less" : `Show all (${blogs.length})`}
                  <span className="notes-more-chev" aria-hidden="true">
                    ⌄
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default NotesPage;
