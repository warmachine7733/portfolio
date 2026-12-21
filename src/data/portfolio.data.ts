export interface WorkExperience {
  id: number;
  company: string;
  position: string;
  duration: string;
  joinDate: string;
  exitDate: string;
  description: string;
  highlights: string[];
  /** Optional headline result shown large on the card, e.g. { value: "40%", label: "faster page loads" } */
  metric?: {
    value: string;
    label: string;
  };
  tech?: string[];
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  field: string;
  duration: string;
  details: string;
}

export interface Project {
  id: number;
  /** URL anchor on the Work page: /work#<slug> */
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];
  imageUrl: string;
  links?: {
    live: string;
    github: string;
  };
  demoRequest?: boolean;
  /** Platforms the app runs on; `available` means a public build exists (it links to `download`). */
  platforms?: { id: "windows" | "ios" | "ipados" | "macos" | "android"; label: string; available: boolean; note: string }[];
  /** Free downloadable build, served from /public. */
  download?: { href: string; label: string; size: string; note: string };
  featured?: boolean;
  /** Where the project stands, shown as a badge. Keep it honest: no "live" for unreleased work. */
  status: "published" | "live" | "private" | "in-progress";
  /** Short label for the status badge, e.g. "Chrome Web Store" */
  statusLabel: string;
  /**
   * Case-study details. Only fill these from facts about the real project;
   * leave a field out rather than inventing content.
   */
  caseStudy?: {
    architecture?: string[];
    challenges?: string[];
    decisions?: string[];
    outcomes?: string[];
  };
  screenshots?: {
    src: string;
    alt: string;
    label: string;
  }[];
  highlights: string[];
}

export interface Social {
  name: string;
  url: string;
}

// Work Experience
export const workExperience: WorkExperience[] = [
  {
    id: 1,
    company: "Launch by NTT DATA",
    position: "Lead Engineer",
    duration: "Feb 2024 - Present",
    joinDate: "19/02/2024",
    exitDate: "",
    description:
      "Lead frontend architecture for integrating the Paymentus billing platform into enterprise utility products across several client accounts. Mentor a team of 4 frontend developers, take part in hiring, review code to keep standards consistent, and join architecture decisions and design reviews.",
    highlights: [
      "Architected a Module Federation platform of 4 applications that 4+ teams build and deploy independently.",
      "Modernized the Webpack build pipeline and dependency graph for faster builds and steadier CI.",
      "Built a shared component library and design system, documented in Storybook and used across the teams.",
      "Reached 90+ Lighthouse scores for performance, accessibility and best practices; cut bundle size with code splitting and compression.",
      "Support live releases and hypercare: watch Dynatrace and Azure dashboards for errors and slowdowns, and work incidents through with backend, QA and support teams.",
      "Use Claude, GitHub Copilot and Gemini for component scaffolding, test generation and documentation, and share the prompt patterns that work with the team.",
    ],
    metric: { value: "4+", label: "teams shipping independently" },
    tech: ["React", "TypeScript", "TanStack Query", "Redux", "Module Federation", "Webpack", "Storybook", "Playwright", "SCSS"],
  },
  {
    id: 2,
    company: "Development Bank of Singapore (DBS)",
    position: "Frontend Engineer",
    duration: "May 2022 - Jan 2024",
    joinDate: "25/05/2022",
    exitDate: "25/01/2024",
    description:
      "Built and maintained three retail internet-banking payment flows (FD, IMPS, NEFT) used in production by bank customers, shipped in monthly releases.",
    highlights: [
      "Led the Webpack 3 to Webpack 5 upgrade across all apps, cutting build times by 35% and reducing bundle size.",
      "Led the JavaScript-to-TypeScript migration across several modules, taking runtime defects in those modules to zero and making the code easier to maintain.",
      "Worked with security, QA and backend teams on production reliability and regulatory compliance for banking flows.",
    ],
    metric: { value: "35%", label: "faster builds after Webpack 5 migration" },
    tech: ["React", "Redux", "Context API", "TypeScript", "SASS"],
  },
  {
    id: 3,
    company: "Cognizant (Client: Verizon)",
    position: "Frontend Engineer",
    duration: "Jul 2020 - Mar 2022",
    joinDate: "14/07/2020",
    exitDate: "01/04/2022",
    description: "Built customer authentication and digital engagement flows for Verizon's customer-facing platforms.",
    highlights: [
      "Improved navigation performance and onboarding through routing optimization and reusable UI architecture.",
      "Delivered API integrations, a reusable form-validation system and accessibility improvements across customer-facing applications.",
    ],
    tech: ["React", "Redux", "Redux-Saga"],
  },
  {
    id: 4,
    company: "Sparity",
    position: "Full Stack Developer",
    duration: "Jul 2019 - May 2020",
    joinDate: "03/07/2019",
    exitDate: "06/05/2020",
    description: "Built scalable multi-module dashboards using React, Node.js and Express.",
    highlights: [
      "Improved real-time data synchronization and state management using RxJS patterns.",
    ],
    tech: ["React", "RxJS", "Node.js", "Express"],
  },
  {
    id: 5,
    company: "PeopleLink Unified Communications",
    position: "Frontend Developer",
    duration: "Sep 2017 - Nov 2018",
    joinDate: "04/09/2017",
    exitDate: "06/11/2018",
    description: "Developed conferencing UI components and deployment automation for enterprise communication products.",
    highlights: [
      "Contributed to Linux deployment pipelines and cloud dashboard integrations across AWS and Azure.",
    ],
    tech: ["React", "JavaScript", "Linux", "AWS", "Azure"],
  },
];

// Education
export const education: Education[] = [
  {
    id: 1,
    institution: "Government College of Engineering, Keonjhar, Odisha",
    degree: "B.Tech",
    field: "Mechanical Engineering",
    duration: "Mar 2012 - Mar 2016",
    details: "CGPA: 7.3",
  },
  {
    id: 2,
    institution: "B.C.S.T, Bhubaneswar",
    degree: "12th (Higher Secondary)",
    field: "Science",
    duration: "Mar 2010 - Mar 2012",
    details: "80%",
  },
  {
    id: 3,
    institution: "M.P.C High School, Betnoti",
    degree: "10th (Secondary)",
    field: "Science",
    duration: "Mar 2010",
    details: "88%",
  },
];

// Certifications
export interface Certification {
  id: number;
  title: string;
  issuer: string;
  credentialId: string;
  url: string;
}

export const certifications: Certification[] = [
  {
    id: 1,
    title: "Build incredibly scalable apps with a microfrontend architecture",
    issuer: "Udemy",
    credentialId: "UC-06aef201-4cb4-4986-a3e0-7246dee76e0d",
    url: "https://www.udemy.com/certificate/UC-06aef201-4cb4-4986-a3e0-7246dee76e0d/",
  },
];

// Technical Skills
export const skills = {
  frontend: ["React", "React Native", "TypeScript", "Next.js", "JavaScript", "SCSS"],
  architecture: ["Micro Frontends", "Module Federation", "Webpack", "Design Systems", "Shared Component Libraries", "Storybook"],
  stateData: ["Redux", "Redux-Saga", "Redux-Thunk", "TanStack Query", "Context API", "RxJS"],
  aiPrompting: ["Prompt Engineering", "AI-Assisted Development", "Context Engineering", "Claude", "GitHub Copilot", "Gemini"],
  testing: ["Jest", "React Testing Library", "Cypress", "Playwright"],
  monitoring: ["Dynatrace", "Azure Dashboards", "Production Support", "Hypercare", "Incident Triage"],
  backendCloud: ["Node.js", "Express", "AWS Lambda", "S3", "CloudFront", "CloudWatch", "IAM", "MongoDB", "Docker"],
  engineering: ["Git", "CI/CD", "Linux", "Performance Optimization", "Accessibility", "Code Review", "Mentoring", "Hiring"],
};

// AI-assisted engineering practice, separate from published projects and employment.
export const aiEngineeringExperience = [
  {
    id: "ai-development",
    title: "AI-assisted engineering",
    description: "Using Claude, GitHub Copilot and Gemini to speed up delivery and raise code quality.",
    highlights: [
      "Code scaffolding, test generation, debugging, code review and documentation with AI assistants.",
      "Built FRAME, a cross-platform media app, with Claude, GitHub Copilot and Gemini.",
    ],
  },
  {
    id: "prompt-engineering",
    title: "Prompt & context engineering",
    description: "Structured prompting and context engineering that make AI output reliable in real codebases.",
    highlights: [
      "Apply structured prompts for component scaffolding and test generation at NTT DATA.",
      "Share reusable prompt patterns with the team.",
    ],
  },
  {
    id: "local-inference",
    title: "Local LLM inference",
    description: "Running and tuning coding models on my own hardware.",
    highlights: [
      "Ran Qwen3 Coder and Qwen2.5 Coder with Ollama, with AMD ROCm GPU acceleration and GPU/CPU offloading.",
      "Connected local coding models to VS Code and debugged tool-calling integration issues.",
    ],
  },
];

// Personal Projects
export const projects: Project[] = [
  {
    id: 1,
    slug: "frame",
    title: "FRAME",
    description: "Private cross-platform personal media app for self-hosted media libraries",
    longDescription:
      "A media app for iOS, iPadOS, macOS and Windows (Android planned) that streams self-hosted SMB libraries over LAN or Tailscale and scans media from the local device filesystem. It unifies media identity across LAN and Tailscale endpoints to prevent duplicate content and playback state; keeps server-scoped movie, TV, anime and custom libraries with persistent metadata and progress; runs background TMDB metadata and English subtitle enrichment that never blocks library discovery; and uses native playback via AVFoundation and Media Foundation with FFmpeg-backed processing. Built with Claude, GitHub Copilot and Gemini.",
    technologies: ["React Native", "TypeScript", "SMB", "Local Filesystem", "Android (planned)", "TMDB", "FFmpeg", "AVFoundation", "Media Foundation", "Tailscale"],
    imageUrl: "",
    demoRequest: true,
    platforms: [
      { id: "windows", label: "Windows", available: true, note: "Free download" },
      { id: "ios", label: "iOS", available: false, note: "Built, not publicly released" },
      { id: "macos", label: "Mac", available: false, note: "Built, not publicly released" },
      { id: "android", label: "Android", available: false, note: "Planned" },
    ],
    download: {
      href: "/downloads/FRAME-windows-x64.zip",
      label: "Download for Windows",
      size: "37 MB",
      note: "Free · Windows 10/11 x64 · developer build: turn on Developer Mode, unzip, run Install-FRAME.ps1",
    },
    featured: true,
    status: "private",
    statusLabel: "Free for Windows · private source",
    screenshots: [
      { src: "/frame/frame-home.jpg", alt: "FRAME iPad home screen showing featured media and movie libraries", label: "Home" },
      { src: "/frame/frame-library-scan.jpg", alt: "FRAME library scan completion summary on iPad", label: "Library scan" },
      { src: "/frame/frame-smb-source.jpg", alt: "FRAME active SMB server and configured storage source on iPad", label: "SMB source" },
      { src: "/frame/frame-movie-library.jpg", alt: "FRAME searchable movies library grid on iPad", label: "Movies" },
      { src: "/frame/frame-downloads.jpg", alt: "FRAME downloads screen with offline download progress", label: "Downloads" },
      { src: "/frame/frame-player.jpg", alt: "FRAME native video player controls on iPad", label: "Player" },
    ],
    highlights: [
      "Unified media identity across LAN and Tailscale endpoints, preventing duplicate content and playback state",
      "Reads and scans media from the local device filesystem",
      "Server-scoped movie, TV, anime, and custom libraries with persistent metadata and progress",
      "Background metadata and subtitle enrichment that never blocks library discovery",
      "Native playback paths with responsive desktop and mobile controls, with Android planned",
    ],
    caseStudy: {
      architecture: [
        "Sources: self-hosted SMB storage reached over LAN or Tailscale, plus the local device filesystem",
        "Server-scoped movie, TV, anime and custom libraries with persistent metadata and progress",
        "Enrichment with TMDB metadata and English subtitles",
        "Native playback via AVFoundation and Media Foundation, with FFmpeg-backed processing",
      ],
      challenges: [
        "The same library can be reached over LAN and over Tailscale; a unified media identity keeps content and playback state from being duplicated",
        "Metadata and subtitle enrichment runs in the background so it never blocks library discovery",
      ],
      decisions: [
        "React Native and TypeScript for one app across iOS, iPadOS, macOS and Windows; Android is planned",
        "Native playback paths per platform, with responsive desktop and mobile controls",
        "Built with Claude, GitHub Copilot and Gemini as AI pair-programmers",
      ],
    },
  },
  {
    id: 2,
    slug: "local-api-mock",
    title: "Local API Mock",
    description: "Published Chrome extension for intercepting and mocking API responses locally during development",
    longDescription:
      "Published Chrome extension for intercepting and mocking API responses locally during development, with request/response editing, persistence and an enable/disable toggle.",
    technologies: ["Chrome Extension", "JavaScript", "API Mocking"],
    imageUrl: "https://portfolio-asset-files.s3.ap-northeast-1.amazonaws.com/local-api-mock.png",
    status: "published",
    statusLabel: "Chrome Web Store",
    links: {
      live: "https://chromewebstore.google.com/detail/local-api-mock/cnbebghfccibfmnnmekgmgffnkjjcfij?authuser=0&hl=en",
      github: "https://github.com/warmachine7733/interceptor-extension",
    },
    highlights: [
      "API response interception",
      "Request/response editing",
      "Mock data persistence",
      "Easy enable/disable toggle",
    ],
    caseStudy: {
      architecture: [
        "Chrome extension that intercepts API responses in the browser during local development",
      ],
      decisions: [
        "Request and response editing inside the extension",
        "Mock data is persisted, and a single toggle enables or disables mocking",
      ],
      outcomes: ["Published on the Chrome Web Store"],
    },
  },
  {
    id: 3,
    slug: "wp-react-cli",
    title: "wp-react-cli",
    description: "Published npm CLI for scaffolding React projects with a pre-optimized Webpack configuration",
    longDescription:
      "An npm CLI utility that streamlines React project scaffolding with Webpack. Saves time by automatically setting up all necessary configurations and dependencies.",
    technologies: ["npm", "JavaScript", "Webpack"],
    imageUrl: "https://portfolio-asset-files.s3.ap-northeast-1.amazonaws.com/wp-react-cli.png",
    status: "published",
    statusLabel: "npm package",
    links: {
      live: "https://www.npmjs.com/package/wp-react-cli",
      github: "https://github.com/warmachine7733/wp-react-cli",
    },
    highlights: [
      "Automated project setup",
      "Webpack pre-configuration",
      "Fast scaffolding",
      "Community maintained",
    ],
    caseStudy: {
      architecture: [
        "npm CLI that scaffolds a React project with a pre-optimized Webpack configuration",
      ],
      decisions: [
        "Sets up all necessary configurations and dependencies automatically, with minimal dependencies for faster builds",
      ],
      outcomes: ["Published on npm"],
    },
  },
  {
    id: 4,
    slug: "package-version-tracker",
    title: "Package Version Tracker",
    description: "React and Redux dashboard that tracks package versions across projects, detects updates and analyzes dependencies",
    longDescription:
      "A comprehensive dashboard application that tracks package versions across multiple projects and detects updates automatically. Built with modern React practices and Redux for state management.",
    technologies: ["React", "JavaScript", "npm", "Redux"],
    imageUrl: "https://portfolio-asset-files.s3.ap-northeast-1.amazonaws.com/package-tracker-app.png",
    status: "live",
    statusLabel: "Live on Vercel",
    links: {
      live: "https://pkg-json-trails.vercel.app",
      github: "https://github.com/warmachine7733/pkg-json-trails",
    },
    highlights: [
      "Real-time package update detection",
      "Multi-project support",
      "Dependency analysis",
      "Export reports",
    ],
    caseStudy: {
      architecture: [
        "React dashboard with Redux for state management",
        "Tracks package versions across multiple projects and detects updates automatically",
      ],
      outcomes: ["Live on Vercel"],
    },
  },
  {
    id: 6,
    slug: "medium-posts-service",
    title: "Medium Posts Service",
    description: "Node.js service that fetches my Medium posts and serves them, with MongoDB as a cache",
    longDescription:
      "A Node.js service that fetches my posts from Medium and serves them, using MongoDB as a cache so posts are not re-fetched from Medium on every request. It feeds the /notes page of this site.",
    technologies: ["Node.js", "MongoDB", "Express"],
    imageUrl: "",
    status: "live",
    statusLabel: "Powers /notes",
    links: {
      live: "https://medium.com/@prateekjena7733",
      github: "",
    },
    highlights: [
      "Fetches posts from Medium",
      "MongoDB cache so Medium is not hit on every request",
      "Serves the posts shown on /notes",
    ],
    caseStudy: {
      architecture: ["Node.js service with MongoDB as a cache in front of Medium"],
    },
  },
  {
    id: 5,
    slug: "auto-intraday-trading",
    title: "Auto Intraday Trading (ORB)",
    description: "Personal algorithmic trading system for NSE cash equities, built around a Stocks-in-Play 5-minute Opening Range Breakout strategy",
    longDescription:
      "A private, in-progress trading system with a Python and FastAPI backend and a React, TypeScript and Vite dashboard, integrated with the Upstox broker API. Its Auto Intraday strategy builds a 09:15-09:20 IST opening range, ranks stocks by relative volume against the previous 14 sessions, and places a protective stop at a fraction of the 14-session ATR beyond the breached boundary. Paper mode places no orders; live execution stays blocked until an explicit readiness check passes, and layered safety breakers can halt trading. It is an engineering project and an experiment, not evidence of profitability.",
    technologies: ["Python", "FastAPI", "React", "TypeScript", "Vite", "Upstox API", "SQLite", "Raspberry Pi"],
    imageUrl: "",
    status: "in-progress",
    statusLabel: "In progress · private repo",
    highlights: [
      "5-minute Opening Range Breakout on NSE cash equities, with the first candle setting the allowed direction",
      "Daily Stocks in Play: eligible stocks ranked by relative volume (RVOL) against the previous 14 sessions",
      "ATR-based protective stops and a fixed 15:00 IST square-off, with no profit target",
      "Paper and live modes; live trading is blocked until explicit readiness verification",
      "Safety breakers for stop-outs and loss streaks, persisted across restarts",
      "Runs as an always-on service on a Raspberry Pi",
    ],
    caseStudy: {
      architecture: [
        "Python backend with a FastAPI API that also serves the built dashboard",
        "React, TypeScript and Vite dashboard for monitoring, settings and trade review",
        "SQLite for persisted state such as selected instruments, safety controls and trade history",
        "Broker keys encrypted on the machine behind a dashboard passphrase; nothing secret in .env",
      ],
      challenges: [
        "Unreadable but accepted broker orders are treated as unknown outcomes and reconciled, never resubmitted",
        "Orders are sent only when the exchange reports a regular session open; holidays and stale status defer them",
      ],
      decisions: [
        "Paper mode makes only market-data requests and places no orders",
        "Separate real and paper results views that never change trading settings",
      ],
    },
  },
];

/** What I'm building right now, shown on the home page. No public link: the repo is private. */
export const currentProject = {
  title: "Auto Intraday Trading (ORB)",
  projectId: 5,
};

/**
 * Goals on the sticky note in the home-page cabin. Taken from the design reference
 * supplied by Prateek; edit freely. `done` draws a tick.
 */
export const goals: { text: string; done: boolean }[] = [
  { text: "FDE course", done: false },
  { text: "AI project", done: false },
  { text: "5 gym sessions", done: false },
  { text: "Better sleep", done: true },
];

// Social Links
export const socialLinks: Social[] = [
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/prateek-jena-5205032b1",
  },
  {
    name: "Medium",
    url: "https://medium.com/@prateekjena7733",
  },
  {
    name: "GitHub",
    url: "https://github.com/warmachine7733",
  },
  {
    name: "Stack Overflow",
    url: "https://stackoverflow.com/users/8932033/warmachine",
  },
];

const calculateCareerDuration = (experience: WorkExperience[]) => {
  const millisecondsInDay = 1000 * 60 * 60 * 24;
  const today = new Date();
  const totalDays = experience.reduce((days, role) => {
    const [joinDay, joinMonth, joinYear] = role.joinDate.split('/').map(Number);
    const [exitDay, exitMonth, exitYear] = (role.exitDate ||
      `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`)
      .split('/')
      .map(Number);
    const start = Date.UTC(joinYear, joinMonth - 1, joinDay);
    const end = Date.UTC(exitYear, exitMonth - 1, exitDay);

    return days + Math.floor((end - start) / millisecondsInDay);
  }, 0);

  const wholeYears = Math.floor(totalDays / 365);
  const remainingMonths = Math.floor((totalDays % 365) / 30);
  const years = wholeYears + Math.floor(remainingMonths / 12);
  const months = remainingMonths % 12;
  const yearLabel = `${years} year${years === 1 ? '' : 's'}`;
  const monthLabel = `${months} month${months === 1 ? '' : 's'}`;

  return months === 0 ? yearLabel : `${yearLabel} ${monthLabel}`;
};

const yearsOfExperience = calculateCareerDuration(workExperience);

// Personal Info
export const personalInfo = {
  name: "Prateek Jena",
  title: "Senior Software Developer",
  bio: "I build large-scale React and TypeScript products across payments, banking, telecom and enterprise platforms, from micro frontend architecture to production support, with AI-assisted development built into how I work.",
  location: "Bengaluru, India",
  email: "prateikjena@outlook.com",
  phone: "+91-8123888117",
  yearsOfExperience,
  description: `Senior Software Developer with ${yearsOfExperience} of experience building React and TypeScript products in payments, banking, telecom and enterprise software. I lead frontend architecture for Paymentus integrations at NTT DATA, where a Module Federation platform of 4 applications lets 4+ teams release independently and Lighthouse scores reach 90+. Earlier I built retail-banking payment flows (FD, IMPS, NEFT) at DBS and cut build times by 35% with a Webpack 5 upgrade. I also build Node.js back ends (Express, MongoDB), cover production support during releases, and use AI coding tools for scaffolding, tests and docs.`,
  noticePeriod: "60 days",
};

// Additional Info
export const additionalInfo = {
  currentYear: new Date().getFullYear(),
  techStack: ["React", "Redux", "Node.js", "MongoDB", "Firebase"],
};
