import React, { useState, useEffect } from "react";
import { Blog } from "../../../data/blog.types";
import { SectionHeader } from "../SectionHeader";
import "./Blogs.css";

const BLOG_API_URL = "https://prateek-io-server.vercel.app/getBlogsFromDb";
const MEDIUM_URL = "https://medium.com/@prateekjena7733";

const formatDate = (blog: Blog) => {
  const date = new Date(blog.isoDate || blog.pubDate);
  if (Number.isNaN(date.getTime())) return blog.pubDate;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const sortTime = (blog: Blog) => new Date(blog.isoDate || blog.pubDate).getTime() || 0;

export const Blogs: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchBlogs = async () => {
      try {
        const response = await fetch(BLOG_API_URL, { signal: controller.signal });
        if (!response.ok) throw new Error("Failed to fetch blogs");
        const data: Blog[] = await response.json();
        setBlogs([...data].sort((a, b) => sortTime(b) - sortTime(a)));
      } catch (err) {
        if ((err as Error).name !== "AbortError") setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchBlogs();
    return () => controller.abort();
  }, []);

  const [latest, ...rest] = blogs;

  return (
    <section id="blogs" className="blogs section">
      <div className="container">
        <SectionHeader
          number="06"
          label="Writing"
          title="Notes from the workbench."
          subtitle="Write-ups on React, tooling and the things I build along the way."
        />

        {loading && (
          <div className="blogs-layout" aria-busy="true" aria-label="Loading articles">
            <div className="blog-skeleton blog-skeleton-featured"></div>
            <div className="blog-list">
              {[0, 1, 2].map((i) => <div key={i} className="blog-skeleton blog-skeleton-row"></div>)}
            </div>
          </div>
        )}

        {!loading && (error || blogs.length === 0) && (
          <div className="blogs-empty glow-card">
            <p>Articles couldn't be loaded right now. You can read them all on Medium.</p>
            <a href={MEDIUM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Open Medium <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}

        {!loading && latest && (
          <div className="blogs-layout">
            <a
              href={latest.guid}
              target="_blank"
              rel="noopener noreferrer"
              className="blog-featured glow-card reveal"
            >
              <div className="blog-featured-image">
                <img src={latest.image} alt="" loading="lazy" />
              </div>
              <div className="blog-featured-body">
                <span className="blog-badge">Latest</span>
                <h3 className="blog-title">{latest.title}</h3>
                <p className="blog-meta">
                  <time dateTime={latest.isoDate}>{formatDate(latest)}</time> · Medium
                </p>
                <span className="blog-read">Read article <span aria-hidden="true">↗</span></span>
              </div>
            </a>

            <ol className="blog-list">
              {rest.slice(0, 4).map((blog, index) => (
                <li key={blog._id} className="reveal" style={{ "--delay": `${index * 70}ms` } as React.CSSProperties}>
                  <a href={blog.guid} target="_blank" rel="noopener noreferrer" className="blog-row">
                    <img src={blog.image} alt="" loading="lazy" className="blog-row-thumb" />
                    <div className="blog-row-text">
                      <h3 className="blog-row-title">{blog.title}</h3>
                      <time className="blog-meta" dateTime={blog.isoDate}>{formatDate(blog)}</time>
                    </div>
                    <span className="blog-row-arrow" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={MEDIUM_URL} target="_blank" rel="noopener noreferrer" className="blog-all">
                  All articles on Medium <span aria-hidden="true">→</span>
                </a>
              </li>
            </ol>
          </div>
        )}
      </div>
    </section>
  );
};
