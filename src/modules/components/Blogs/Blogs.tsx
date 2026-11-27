import React, { useEffect, useState } from "react";
import { Blog } from "../../../data/blog.types";
import "./Blogs.css";

const BLOG_API_URL = "https://prateek-io-server.vercel.app/getBlogsFromDb";
const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const Blogs: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(BLOG_API_URL, { signal: controller.signal });
        if (!response.ok) throw new Error("The article feed is currently unavailable.");
        const data: Blog[] = await response.json();
        setBlogs(Array.isArray(data) ? data : []);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "The article feed is currently unavailable.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, []);

  return (
    <section className="page-section blog-page">
      <div className="content-shell reference-page-content blog-content-width">
        <header className="reference-heading">
          <p className="terminal-kicker">prateek@linux:~$ ls ./blog</p>
          <h1>Blog<span>.</span></h1>
          <p>Thoughts on engineering, tools and systems.</p>
        </header>
        <div className="article-list-window">
          <div className="article-window-title"><span>Latest articles</span><a href="https://medium.com/@prateekjena7733" target="_blank" rel="noopener noreferrer">View all posts ↗</a></div>
          {loading && <div className="article-state"><span className="status-spinner" />Loading articles…</div>}
          {error && <div className="article-state"><h2>Articles temporarily unavailable</h2><p>{error}</p></div>}
          {!loading && !error && blogs.length === 0 && <div className="article-state"><h2>No published articles yet</h2><p>New writing will appear here from the connected feed.</p></div>}
          {!loading && blogs.length > 0 && blogs.map((blog) => (
            <a className="article-row" href={blog.guid} target="_blank" rel="noopener noreferrer" key={blog._id}>
              <span className="article-file-icon" aria-hidden="true">≡</span>
              <div className="article-main"><h2>{blog.title}</h2><span>by {blog.creator}</span></div>
              <div className="article-meta"><time dateTime={blog.isoDate}>{formatDate(blog.isoDate)}</time><span>Read on Medium</span></div>
              <div className="article-tags"><span>Engineering</span><span>Medium</span></div>
              <span className="article-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
