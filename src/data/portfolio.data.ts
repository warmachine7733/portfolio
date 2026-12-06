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
  featured?: boolean;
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
      "Drive frontend architecture for integrating the Paymentus billing platform into enterprise utility products used across multiple client accounts, and mentor a team of 4 frontend developers.",
    highlights: [
      "Architected a Module Federation micro frontend platform running 4 applications, letting 4+ teams build and deploy independently and removing cross-team release coordination bottlenecks.",
      "Built shared component libraries and a design system, documented in Storybook and adopted by 4+ engineering teams.",
      "Achieved 90+ Lighthouse scores across performance, accessibility and best practices; reduced production bundle size through code splitting and compression.",
      "Modernized the Webpack build pipeline and dependency graph, speeding up builds and making CI more reliable for all teams.",
      "Provide production support and hypercare for live releases, using Dynatrace and Azure dashboards to monitor health and triage incidents.",
      "Apply AI-assisted workflows (Claude, GitHub Copilot, Gemini) with structured prompting for scaffolding, test generation and documentation.",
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
      "Built and maintained secure retail internet-banking payment workflows, including FD, IMPS and NEFT, used in production by banking customers.",
    highlights: [
      "Led migration from Webpack 3 to Webpack 5, cutting build times by 35% and improving CI pipeline stability.",
      "Led JavaScript-to-TypeScript migration across multiple modules, reducing runtime defects and improving long-term maintainability.",
      "Partnered with security, QA and backend teams to maintain production reliability and regulatory compliance for banking workflows.",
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
    description: "Built customer authentication and digital engagement workflows for Verizon's customer-facing platforms.",
    highlights: [
      "Improved navigation performance and onboarding experience through routing optimization and reusable UI architecture.",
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
    duration: "2008 - 2010",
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
    title: "Certificate of Completion",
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
  backendCloud: ["Node.js", "Express", "AWS Lambda", "S3", "CloudFront", "CloudWatch", "IAM"],
  engineering: ["Git", "CI/CD", "Linux", "Performance Optimization", "Accessibility", "Code Review", "Mentoring"],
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
    title: "FRAME",
    description: "Private cross-platform personal media app for self-hosted media libraries",
    longDescription:
      "A cross-platform personal media app for streaming self-hosted libraries across iOS, iPadOS, macOS, and Windows. Android is planned. FRAME streams from self-hosted SMB storage over LAN or Tailscale and supports reading and scanning media from the local device filesystem. It enriches libraries with TMDB metadata and English subtitles, and uses native playback via AVFoundation and Media Foundation with FFmpeg-backed processing. Built with Claude, GitHub Copilot and Gemini.",
    technologies: ["React Native", "TypeScript", "SMB", "Local Filesystem", "Android (planned)", "TMDB", "FFmpeg", "AVFoundation", "Media Foundation", "Tailscale"],
    imageUrl: "",
    demoRequest: true,
    featured: true,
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
  },
  {
    id: 2,
    title: "Local API Mock",
    description: "Published Chrome extension for intercepting and mocking API responses locally during development",
    longDescription:
      "Published Chrome extension for intercepting and mocking API responses locally during development, with request/response editing, persistence and an enable/disable toggle.",
    technologies: ["Chrome Extension", "JavaScript", "API Mocking"],
    imageUrl: "https://portfolio-asset-files.s3.ap-northeast-1.amazonaws.com/local-api-mock.png",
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
  },
  {
    id: 3,
    title: "wp-react-cli",
    description: "Published npm CLI for scaffolding React projects with a pre-optimized Webpack configuration",
    longDescription:
      "An npm CLI utility that streamlines React project scaffolding with Webpack. Saves time by automatically setting up all necessary configurations and dependencies.",
    technologies: ["npm", "JavaScript", "Webpack"],
    imageUrl: "https://portfolio-asset-files.s3.ap-northeast-1.amazonaws.com/wp-react-cli.png",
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
  },
  {
    id: 4,
    title: "Package Version Tracker",
    description: "React and Redux dashboard that tracks package versions across projects, detects updates and analyzes dependencies",
    longDescription:
      "A comprehensive dashboard application that tracks package versions across multiple projects and detects updates automatically. Built with modern React practices and Redux for state management.",
    technologies: ["React", "JavaScript", "npm", "Redux"],
    imageUrl: "https://portfolio-asset-files.s3.ap-northeast-1.amazonaws.com/package-tracker-app.png",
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
  },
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
  title: "Senior Frontend Engineer",
  bio: "I build large-scale React and TypeScript products across payments, banking, telecom and enterprise platforms, from micro frontend architecture to production support, with AI-assisted development built into how I work.",
  location: "Bengaluru, India",
  email: "prateikjena@outlook.com",
  phone: "+91-8123888117",
  dob: "28 March 1995",
  yearsOfExperience,
  description: `Senior Frontend Engineer with ${yearsOfExperience} of experience building large-scale React and TypeScript products across payments, banking, telecom and enterprise platforms. At NTT DATA I drive frontend architecture for Paymentus integrations, where a Module Federation micro frontend platform, a design system and shared component libraries let 4+ teams ship independently. Before that I delivered secure retail-banking payment workflows (FD, IMPS, NEFT) at DBS. I'm strong in performance, accessibility, CI/CD and production support, and I use Claude, GitHub Copilot and Gemini with structured prompting to deliver faster with better code quality.`,
};

// Additional Info
export const additionalInfo = {
  currentYear: new Date().getFullYear(),
  techStack: ["React", "Redux", "Node.js", "MongoDB", "Firebase"],
};
