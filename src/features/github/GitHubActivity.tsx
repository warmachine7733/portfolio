import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { SocialIcon } from "../../ui";
import {
  GITHUB_URL,
  USERNAME,
  fetchContributions,
  fetchProfileStats,
  type ContributionDay,
  type ProfileStats,
} from "./api";

import "./GitHubActivity.css";

/* ------------------------------------------------------------------ *
 * Real GitHub contribution calendar for the profile in socialLinks.
 *  - variant="compact": the home-page strip (ref 01): title + total on
 *    the left, heatmap in the middle, profile numbers on the right.
 *  - variant="panel": the Notes-page panel (ref 03): "A year in commits."
 *    with a year stepper, a stats row, the heatmap and a legend.
 * Every number comes from a live response; a stat that fails is omitted.
 * ------------------------------------------------------------------ */

const LAST = "last";

// Dates are calendar days: always parse and format them in UTC
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const formatDay = (day: string, withWeekday = false) =>
  toDate(day).toLocaleDateString("en-US", {
    weekday: withWeekday ? "short" : undefined,
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const num = (count: number) => count.toLocaleString("en-US");
const plural = (count: number, word: string) => `${num(count)} ${word}${count === 1 ? "" : "s"}`;
const todayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const summarise = (days: ContributionDay[]) => {
  let total = 0;
  let activeDays = 0;
  let streak = 0;
  let longestStreak = 0;
  let busiest: ContributionDay | null = null;
  days.forEach((day) => {
    total += day.count;
    if (day.count > 0) activeDays += 1;
    streak = day.count > 0 ? streak + 1 : 0;
    longestStreak = Math.max(longestStreak, streak);
    if (day.count > 0 && (!busiest || day.count > busiest.count)) busiest = day;
  });
  return { total, activeDays, longestStreak, busiest: busiest as ContributionDay | null };
};

/** Month names with the week column they start in. Drops a first month too narrow for its label. */
const getMonthLabels = (days: ContributionDay[], offset: number) => {
  const labels: { name: string; column: number }[] = [];
  days.forEach((day, index) => {
    if (index > 0 && !day.date.endsWith("-01")) return;
    labels.push({
      name: toDate(day.date).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      column: Math.floor((index + offset) / 7) + 1,
    });
  });
  if (labels.length > 1 && labels[1].column - labels[0].column < 3) labels.shift();
  return labels;
};

type Status = "loading" | "ready" | "error";

interface Tooltip {
  index: number;
  x: number;
  y: number;
  above: boolean;
}

/* ---------- Icons ---------- */

const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

const CommitIcon = () => (
  <svg {...iconProps}>
    <circle cx="6" cy="5" r="2" />
    <circle cx="18" cy="5" r="2" />
    <circle cx="12" cy="19" r="2" />
    <path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5" />
  </svg>
);
const RepoIcon = () => (
  <svg {...iconProps}>
    <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" />
    <path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 21v2l1.5-1 1.5 1v-2" />
  </svg>
);
const FlameIcon = () => (
  <svg {...iconProps}>
    <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.2-3.8 2.3-5 .3 1.6 1 2.6 2.2 3C11 8.5 11.3 5.6 12 3z" />
  </svg>
);
const Chevron: React.FC<{ dir: "left" | "right" }> = ({ dir }) => (
  <svg {...iconProps} width={14} height={14} strokeWidth={2.2}>
    <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/* ---------- Component ---------- */

export interface GitHubActivityProps {
  className?: string;
  /** compact = home strip (default); panel = Notes page "A year in commits." */
  variant?: "compact" | "panel";
  /** Heading level for the title, so it fits the page outline */
  headingLevel?: 2 | 3;
}

export const GitHubActivity: React.FC<GitHubActivityProps> = ({ className, variant = "compact", headingLevel = 2 }) => {
  const isPanel = variant === "panel";
  const [range, setRange] = useState<string>(LAST);
  const [data, setData] = useState<{ range: string; days: ContributionDay[] } | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [years, setYears] = useState<string[]>([]);
  const [profile, setProfile] = useState<ProfileStats | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const [retry, setRetry] = useState(0);

  const rootRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const daysRef = useRef<HTMLDivElement>(null);
  const liveId = useId();
  const titleId = useId();
  const Heading = `h${headingLevel}` as "h2" | "h3";

  // Contributions for the selected range. Single years come from the "all" response.
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    const request =
      range === LAST
        ? fetchContributions("last").then((response) => response.contributions)
        : fetchContributions("all").then((response) => response.contributions.filter((day) => day.date.startsWith(`${range}-`)));
    request
      .then((contributions) => {
        if (cancelled) return;
        const today = todayKey();
        // A calendar year includes future days; leave them out
        const days = contributions.filter((day) => day.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1));
        if (!days.length) throw new Error("No contribution data");
        setData({ range, days });
        setActive(null);
        setTooltip(null);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [range, retry]);

  // Years with contributions (for the stepper) and the profile numbers. Both optional.
  useEffect(() => {
    let cancelled = false;
    if (isPanel) {
      fetchContributions("all")
        .then((response) => {
          if (cancelled) return;
          const withData = Object.entries(response.total)
            .filter(([year, count]) => /^\d{4}$/.test(year) && count > 0)
            .map(([year]) => year)
            .sort((a, b) => Number(b) - Number(a));
          setYears(withData);
        })
        .catch(() => undefined);
    }
    fetchProfileStats().then((stats) => {
      if (!cancelled) setProfile(stats);
    });
    return () => {
      cancelled = true;
    };
  }, [isPanel]);

  const days = data?.days ?? [];
  const graph = useMemo(() => {
    if (!days.length) return null;
    const offset = toDate(days[0].date).getUTCDay(); // empty cells before the first day; weeks start on Sunday
    return {
      ...summarise(days),
      offset,
      weeks: Math.ceil((days.length + offset) / 7),
      months: getMonthLabels(days, offset),
    };
  }, [days]);

  const shownRange = data?.range ?? range;
  const rangeLabel = shownRange === LAST ? "in the last year" : `in ${shownRange}`;

  // Start at the most recent weeks when the graph scrolls sideways (phones)
  useEffect(() => {
    const scroller = scrollRef.current;
    if (status === "ready" && scroller) scroller.scrollLeft = shownRange === LAST ? scroller.scrollWidth : 0;
  }, [status, shownRange]);

  const placeTooltip = useCallback((index: number) => {
    const root = rootRef.current;
    const cell = daysRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!root || !cell) return;
    const rootRect = root.getBoundingClientRect();
    const cellRect = cell.getBoundingClientRect();
    const width = 168; // about the tooltip width; keeps it inside the panel
    const left = cellRect.left - rootRect.left - 6;
    const x = Math.min(Math.max(left, 8), rootRect.width - width - 8);
    const top = cellRect.top - rootRect.top;
    const below = top + cellRect.height + 10;
    const above = below + 64 > rootRect.height;
    setTooltip({ index, x, y: above ? top - 8 : below, above });
  }, []);

  const showDay = useCallback(
    (index: number) => {
      setActive(index);
      placeTooltip(index);
    },
    [placeTooltip]
  );

  const hide = () => setTooltip(null);

  const onPointerOver = (event: React.PointerEvent) => {
    const index = (event.target as HTMLElement).dataset.index;
    if (index === undefined) return;
    showDay(Number(index));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!days.length) return;
    const current = active ?? days.length - 1;
    const moves: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
    let next: number | null = null;
    if (event.key in moves) next = current + moves[event.key];
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = days.length - 1;
    else if (event.key === "Escape") {
      hide();
      return;
    }
    if (next === null) return;
    event.preventDefault();
    next = Math.min(Math.max(next, 0), days.length - 1);
    const cell = daysRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`);
    cell?.scrollIntoView({ block: "nearest", inline: "nearest" });
    showDay(next);
  };

  const onFocus = (event: React.FocusEvent) => {
    if (event.target !== event.currentTarget || !days.length) return;
    // Only show a day when focus came from the keyboard
    if (event.currentTarget.matches(":focus-visible")) showDay(active ?? days.length - 1);
  };

  const tipDay = tooltip ? days[tooltip.index] : null;
  const activeDay = active !== null ? days[active] : null;
  const isSwitching = status === "loading" && data !== null;

  /* Year stepper: newest first. "‹" goes back in time, "›" forward. */
  const ranges = [LAST, ...years];
  const rangeIndex = Math.max(ranges.indexOf(range), 0);
  const older = ranges[rangeIndex + 1];
  const newer = rangeIndex > 0 ? ranges[rangeIndex - 1] : undefined;
  const rangeName = (value: string) => (value === LAST ? "Last 12 months" : value);
  const onStepperKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft" && older) {
      event.preventDefault();
      setRange(older);
    } else if (event.key === "ArrowRight" && newer) {
      event.preventDefault();
      setRange(newer);
    }
  };

  /* ---------- Pieces ---------- */

  const calendar = graph && status !== "error" && (
    <div className={`gh-calendar${isSwitching ? " is-switching" : ""}`}>
      <div
        ref={scrollRef}
        className="gh-scroll"
        tabIndex={0}
        role="group"
        aria-label={`Contribution calendar ${rangeLabel}. Use the arrow keys to move between days.`}
        aria-describedby={liveId}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={hide}
        onScroll={hide}
      >
        <div className="gh-graph" style={{ "--weeks": graph.weeks } as React.CSSProperties}>
          <div className="gh-months" aria-hidden="true">
            {graph.months.map((month) => (
              <span key={`${month.name}-${month.column}`} style={{ gridColumnStart: month.column }}>
                {month.name}
              </span>
            ))}
          </div>
          <div className="gh-weekdays" aria-hidden="true">
            <span style={{ gridRow: 2 }}>Mon</span>
            <span style={{ gridRow: 4 }}>Wed</span>
            <span style={{ gridRow: 6 }}>Fri</span>
          </div>
          <div
            ref={daysRef}
            className="gh-days"
            role="img"
            aria-label={`${plural(graph.total, "contribution")} on ${plural(graph.activeDays, "day")} ${rangeLabel}.${
              graph.busiest ? ` Busiest day: ${formatDay(graph.busiest.date)} with ${graph.busiest.count}.` : ""
            } Longest streak: ${plural(graph.longestStreak, "day")}.`}
            onPointerOver={onPointerOver}
            onPointerLeave={hide}
          >
            {days.map((day, index) => (
              <span
                key={day.date}
                className={`gh-day${active === index && tooltip ? " is-active" : ""}`}
                data-index={index}
                data-level={day.level}
                style={index === 0 ? { gridRowStart: graph.offset + 1 } : undefined}
              />
            ))}
          </div>
        </div>
      </div>
      {isPanel && (
        <div className="gh-legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="gh-day" data-level={level} />
          ))}
          <span>More</span>
        </div>
      )}
    </div>
  );

  const skeleton = status === "loading" && !data && (
    <div className="gh-calendar">
      <div className="gh-skeleton" aria-hidden="true">
        {Array.from({ length: 53 * 7 }, (_, i) => (
          <span key={i} style={{ animationDelay: `${(i % 53) * 18}ms` }} />
        ))}
      </div>
      <span className="sr-only">Loading GitHub contributions</span>
    </div>
  );

  const error = status === "error" && (
    <div className="gh-error" role="alert">
      <p>The contribution graph couldn&apos;t be loaded right now. The live graph is always on GitHub.</p>
      <div className="gh-error-actions">
        <button type="button" className="btn btn-outline" onClick={() => setRetry((n) => n + 1)}>
          Try again
        </button>
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          Open @{USERNAME} on GitHub <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );

  const viewLink = (
    <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="gh-link">
      {isPanel && (
        <span className="gh-link-icon">
          <SocialIcon name="GitHub" />
        </span>
      )}
      View on GitHub <span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );

  const tooltipCard = tooltip && tipDay && (
    <div
      className={`gh-tooltip${tooltip.above ? " is-above" : ""}`}
      style={{ left: tooltip.x, top: tooltip.y }}
      role="tooltip"
      aria-hidden="true"
    >
      <strong>{formatDay(tipDay.date)}</strong>
      <span>
        <i className="gh-day" data-level={tipDay.level} />
        {tipDay.count === 0 ? "No contributions" : plural(tipDay.count, "contribution")}
      </span>
    </div>
  );

  const live = (
    <p id={liveId} className="sr-only" aria-live="polite">
      {activeDay ? `${plural(activeDay.count, "contribution")} on ${formatDay(activeDay.date, true)}` : ""}
    </p>
  );

  const rootClass = ["gh", `gh--${variant}`, className].filter(Boolean).join(" ");

  /* ---------- Panel (Notes) ---------- */
  if (isPanel) {
    return (
      <section ref={rootRef} className={rootClass} aria-labelledby={titleId} aria-busy={status === "loading"}>
        <div className="gh-intro">
          <Heading id={titleId} className="gh-panel-title">
            A year in <em>commits.</em>
          </Heading>
          <p className="gh-blurb">
            My public GitHub activity {shownRange === LAST ? "over the last year" : `in ${shownRange}`}: side projects,
            tools and experiments, pulled live from GitHub.
          </p>
          {viewLink}
        </div>

        <div className="gh-main">
          <div className="gh-toolbar">
            <div className="gh-stepper" role="group" aria-label="Contribution period" onKeyDown={onStepperKey}>
              <button
                type="button"
                className="gh-step"
                onClick={() => older && setRange(older)}
                disabled={!older}
                aria-label={older ? `Show ${rangeName(older)}` : "No earlier year"}
              >
                <Chevron dir="left" />
              </button>
              <span className="gh-step-value" aria-live="polite">
                {shownRange === LAST ? (
                  <>
                    <span className="gh-step-short" aria-hidden="true">Last 12 mo</span>
                    <span className="sr-only">Last 12 months</span>
                  </>
                ) : (
                  shownRange
                )}
              </span>
              <button
                type="button"
                className="gh-step"
                onClick={() => newer && setRange(newer)}
                disabled={!newer}
                aria-label={newer ? `Show ${rangeName(newer)}` : "No later period"}
              >
                <Chevron dir="right" />
              </button>
            </div>

            {graph && status !== "error" && (
              <ul className="gh-statrow" aria-label={`GitHub stats ${rangeLabel}`}>
                <li>
                  <CommitIcon />
                  <strong>{num(graph.total)}</strong> contributions
                </li>
                {profile?.publicRepos != null && (
                  <li>
                    <RepoIcon />
                    <strong>{num(profile.publicRepos)}</strong> repositories
                  </li>
                )}
                <li>
                  <FlameIcon />
                  <strong>{num(graph.activeDays)}</strong> days active
                </li>
              </ul>
            )}
          </div>

          {error}
          {skeleton}
          {calendar}
        </div>

        {tooltipCard}
        {live}
      </section>
    );
  }

  /* ---------- Compact (Home) ---------- */
  const stats: { value: number; label: string }[] = [];
  if (graph && status !== "error") stats.push({ value: graph.total, label: "contributions" });
  if (profile?.publicRepos != null) stats.push({ value: profile.publicRepos, label: "repositories" });
  if (profile?.stars != null) stats.push({ value: profile.stars, label: "stars" });
  if (profile?.originals != null) stats.push({ value: profile.originals, label: "open source" });

  return (
    <section ref={rootRef} className={rootClass} aria-labelledby={titleId} aria-busy={status === "loading"}>
      <div className="gh-intro">
        <div className="gh-title">
          <span className="gh-title-icon" aria-hidden="true">
            <SocialIcon name="GitHub" />
          </span>
          <Heading id={titleId}>GitHub Activity</Heading>
        </div>
        <p className="gh-subtitle">
          {graph && status !== "error" ? (
            <>
              <strong>{num(graph.total)}</strong> contributions {rangeLabel}
            </>
          ) : status === "error" ? (
            "Contribution graph unavailable"
          ) : (
            "Loading contributions…"
          )}
        </p>
        {viewLink}
      </div>

      <div className="gh-main">
        {error}
        {skeleton}
        {calendar}
      </div>

      {stats.length > 0 && (
        <dl className="gh-stats">
          {stats.map((stat) => (
            <div key={stat.label} title={stat.label === "open source" ? "Public repositories that aren't forks" : undefined}>
              <dt>{stat.label}</dt>
              <dd>{num(stat.value)}</dd>
            </div>
          ))}
        </dl>
      )}

      {tooltipCard}
      {live}
    </section>
  );
};

export default GitHubActivity;
