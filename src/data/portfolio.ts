// =============================================================================
// SINGLE SOURCE OF TRUTH — Abhishek Verma Developer Portfolio
// =============================================================================
// Update this single file to edit your profile, skills, experience, projects,
// education, navigation, or social links without touching any UI component.
//
// QUICK GUIDE:
//   • Add a new skill:      Append `{ name, iconKey }` to the target group in `skillCategories`.
//                           Check `src/components/TechIcon.tsx` for supported `iconKey` values.
//   • Add a new job:        Prepend an `ExperienceItem` object to `experiences`.
//   • Add a new project:    Prepend a `ProjectItem` object to `projects`.
//   • Swap profile photo:   Overwrite `public/images/profile.jpg` (or update `profile.avatarUrl`).
//   • Swap CV / Resume:     Overwrite `public/resume/Abhishek_Verma_CV.pdf` (or use "Update CV").
// =============================================================================

export type SkillCategoryId =
  | "backend"
  | "frontend"
  | "databases"
  | "devops"
  | "ai";

/**
 * Valid icon keys mapped safely to real brand logos in `src/components/TechIcon.tsx`.
 */
export type TechIconKey =
  // Backend
  | "java"
  | "springboot"
  | "springsecurity"
  | "spring"
  | "hibernate"
  | "nodejs"
  | "express"
  | "csharp"
  | "dotnet"
  | "api"
  | "websocket"
  // Frontend
  | "react"
  | "nextjs"
  | "typescript"
  | "javascript"
  | "tailwindcss"
  | "zustand"
  | "framer"
  | "html5"
  | "css3"
  // Databases & Caching
  | "mysql"
  | "postgresql"
  | "mongodb"
  | "sqlserver"
  | "oracle"
  | "redis"
  // DevOps & Tools
  | "docker"
  | "jwt"
  | "git"
  | "github"
  | "intellij"
  | "vscode"
  | "maven"
  | "pgadmin"
  | "vercel"
  | "railway"
  | "flutter"
  | "wordpress"
  | "security"
  // AI Tools
  | "cursor"
  | "claude"
  | "antigravity"
  | "sparkles"
  // Generic fallback
  | "code";

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  email: string;
  phone: string;
  whatsapp: string;
}

export interface ProfileConfig {
  fullName: string;
  initials: string;
  brandName: string;
  headline: string;
  tagline: string;
  availabilityBadge: string;
  location: string;
  phone: string;
  email: string;
  avatarUrl: string;
  resumeUrl: string;
  resumeFilename: string;
  siteUrl: string;
  social: SocialLinks;
  highlights: Array<{ value: string; label: string }>;
}

export interface SkillItem {
  name: string;
  iconKey: TechIconKey;
}

export interface SkillCategory {
  id: SkillCategoryId;
  title: string;
  filterLabel: string;
  description: string;
  iconKey: "server" | "layout" | "database" | "wrench" | "sparkles";
  skills: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  employmentType: string;
  summary: string;
  achievements: string[];
  techStack: SkillItem[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Full-Stack" | "Backend" | "Real-Time" | "Frontend";
  featured: boolean;
  summary: string;
  architectureHighlights: string[];
  metrics?: string[];
  techStack: SkillItem[];
  githubUrl?: string;
  liveUrl?: string;
  status: "Production" | "In Progress" | "Completed";
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  gpa: string;
  highlights: string[];
}

// =============================================================================
// 1. PROFILE & CONTACT
// =============================================================================
export const profile: ProfileConfig = {
  fullName: "Abhishek Verma",
  initials: "AV",
  brandName: "Abhishek Verma",
  headline: "Java Full-Stack Developer",
  tagline:
    "Engineering resilient distributed backends and crisp, high-performance web platforms with Java, Spring Boot, Next.js, and TypeScript.",
  availabilityBadge: "Open to Software Engineering Opportunities",
  location: "Noida, Uttar Pradesh, India (Open to Relocation / Remote)",
  phone: "+91-8726406554",
  email: "av6583433@gmail.com",
  // Drop your portrait photo into `public/images/profile.jpg`
  avatarUrl: "/images/profile.jpg",
  // Drop your latest CV PDF into `public/resume/Abhishek_Verma_CV.pdf`
  resumeUrl: "/resume/Abhishek_Verma_CV.pdf",
  resumeFilename: "Abhishek_Verma_CV.pdf",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://abhishek-portfolio-gold-one.vercel.app",
  social: {
    github: "https://github.com/abhishekverma4063",
    linkedin: "https://www.linkedin.com/in/abhishek-verma-148602378",
    email: "mailto:av6583433@gmail.com",
    phone: "tel:+918726406554",
    whatsapp: "https://wa.me/918726406554",
  },
  highlights: [
    { value: "7+", label: "Shipped Projects" },
    { value: "30+", label: "Core Technologies" },
    { value: "7.94", label: "B.Tech CSE GPA" },
  ],
};

// =============================================================================
// 2. NAVIGATION LINKS
// =============================================================================
export const navItems: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

// =============================================================================
// 3. TECHNICAL EXPERTISE / SKILLS
// =============================================================================
// To add a new skill, append `{ name: "Kafka", iconKey: "server" }` to `skills`.
export const skillCategories: SkillCategory[] = [
  {
    id: "backend",
    title: "Backend Development",
    filterLabel: "Backend",
    description:
      "Designing resilient REST APIs, reactive services, secure authentication pipelines, and real-time WebSocket architectures.",
    iconKey: "server",
    skills: [
      { name: "Java", iconKey: "java" },
      { name: "Spring Boot", iconKey: "springboot" },
      { name: "Spring Security", iconKey: "springsecurity" },
      { name: "Spring WebFlux", iconKey: "spring" },
      { name: "Spring Data JPA", iconKey: "spring" },
      { name: "Hibernate ORM", iconKey: "hibernate" },
      { name: "Node.js", iconKey: "nodejs" },
      { name: "Express", iconKey: "express" },
      { name: "C#", iconKey: "csharp" },
      { name: "ASP.NET", iconKey: "dotnet" },
      { name: "REST APIs", iconKey: "api" },
      { name: "WebSockets (STOMP)", iconKey: "websocket" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    filterLabel: "Frontend",
    description:
      "Crafting crisp, accessible, high-performance interfaces with modern React, server rendering, and fluid motion design.",
    iconKey: "layout",
    skills: [
      { name: "React", iconKey: "react" },
      { name: "Next.js", iconKey: "nextjs" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "JavaScript", iconKey: "javascript" },
      { name: "Tailwind CSS", iconKey: "tailwindcss" },
      { name: "Zustand", iconKey: "zustand" },
      { name: "Framer Motion", iconKey: "framer" },
      { name: "HTML5", iconKey: "html5" },
      { name: "CSS3", iconKey: "css3" },
    ],
  },
  {
    id: "databases",
    title: "Databases & Caching",
    filterLabel: "Database & Caching",
    description:
      "Relational schema modeling, query optimization, indexing strategies, document stores, and low-latency Redis caching.",
    iconKey: "database",
    skills: [
      { name: "MySQL", iconKey: "mysql" },
      { name: "PostgreSQL", iconKey: "postgresql" },
      { name: "MongoDB", iconKey: "mongodb" },
      { name: "SQL Server", iconKey: "sqlserver" },
      { name: "Oracle Database", iconKey: "oracle" },
      { name: "Redis", iconKey: "redis" },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Tools",
    filterLabel: "DevOps & Tools",
    description:
      "Containerized builds, secure token workflows, disciplined version control, and automated cloud deployments.",
    iconKey: "wrench",
    skills: [
      { name: "Docker", iconKey: "docker" },
      { name: "JWT", iconKey: "jwt" },
      { name: "Git", iconKey: "git" },
      { name: "GitHub", iconKey: "github" },
      { name: "IntelliJ IDEA", iconKey: "intellij" },
      { name: "VS Code", iconKey: "vscode" },
      { name: "Apache Maven", iconKey: "maven" },
      { name: "MySQL Workbench", iconKey: "mysql" },
      { name: "pgAdmin 4", iconKey: "pgadmin" },
      { name: "Vercel", iconKey: "vercel" },
      { name: "Railway", iconKey: "railway" },
    ],
  },
  {
    id: "ai",
    title: "AI-Assisted Development",
    filterLabel: "AI Tools",
    description:
      "Accelerating architecture reviews, refactoring cycles, test generation, and rapid prototyping with modern AI engineering tools.",
    iconKey: "sparkles",
    skills: [
      { name: "Cursor AI", iconKey: "cursor" },
      { name: "Claude", iconKey: "claude" },
      { name: "Antigravity IDE", iconKey: "antigravity" },
    ],
  },
];

// =============================================================================
// 4. EXPERIENCE TIMELINE
// =============================================================================
// To add a new role, prepend an object matching `ExperienceItem` below.
export const experiences: ExperienceItem[] = [
  {
    id: "ocryn-media",
    role: "Java Full Stack Developer",
    company: "Ocryn Media",
    location: "Noida, India / Hybrid",
    period: "Jun 2026 – Present",
    employmentType: "Full-Time",
    summary:
      "Driving platform modernization from legacy CMS pages to a scalable Java Spring Boot and Next.js engineering stack.",
    achievements: [
      "Maintaining and optimizing company service pages on WordPress (Blocksy & Elementor) with a focus on Core Web Vitals and responsive UX.",
      "Architecting a migration toward a dynamic Java Spring Boot and Next.js platform featuring an integrated hiring portal.",
      "Designing RESTful APIs, DTO validation pipelines, and database indexing strategies to support long-term scalability.",
    ],
    techStack: [
      { name: "Java", iconKey: "java" },
      { name: "Spring Boot", iconKey: "springboot" },
      { name: "Next.js", iconKey: "nextjs" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "REST APIs", iconKey: "api" },
      { name: "WordPress", iconKey: "wordpress" },
    ],
  },
];

// =============================================================================
// 5. FEATURED PROJECTS
// =============================================================================
// To add a new project, prepend an object matching `ProjectItem` below.
export const projects: ProjectItem[] = [
  {
    id: "voyage-iq",
    title: "VoyageIQ",
    subtitle: "Autonomous & Secure Travel Logistics Platform",
    category: "Full-Stack",
    featured: true,
    status: "Production",
    summary:
      "Full-stack travel logistics platform combining real-time WebSocket tracking, Redis-backed caching, containerized microservices, and a zero-knowledge biometric verification gateway.",
    architectureHighlights: [
      "Built a client-side SHA-256 Zero-Knowledge Biometric Gateway using HTML5 MediaDevices API so raw biometric payloads never leave the device.",
      "Implemented bi-directional real-time itinerary and telemetry updates over WebSockets (STOMP) backed by Java Spring Boot.",
      "Modeled normalized relational schemas with Spring Data JPA on PostgreSQL and offloaded hot reads to Redis cache layers.",
      "Containerized the backend services with Docker for reproducible local and cloud deployments.",
    ],
    metrics: ["Real-time STOMP", "SHA-256 ZK Gateway", "Dockerized"],
    techStack: [
      { name: "Next.js", iconKey: "nextjs" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "Spring Boot", iconKey: "springboot" },
      { name: "Spring Data JPA", iconKey: "spring" },
      { name: "WebSockets (STOMP)", iconKey: "websocket" },
      { name: "PostgreSQL", iconKey: "postgresql" },
      { name: "Redis", iconKey: "redis" },
      { name: "Docker", iconKey: "docker" },
    ],
    githubUrl: "https://github.com/abhishekverma4063",
  },
  {
    id: "watch-party",
    title: "WatchParty",
    subtitle: "Synchronized Video Streaming Platform",
    category: "Real-Time",
    featured: true,
    status: "Production",
    summary:
      "Multi-user synchronized video playback platform enabling rooms to watch together with frame-accurate state sync and hardened cookie-based JWT authentication.",
    architectureHighlights: [
      "Engineered low-latency room state synchronization (play, pause, seek, drift correction) with Node.js, Express, and Socket.io.",
      "Secured user sessions with JWT stored strictly inside HTTP-only, SameSite-configured cookies to mitigate XSS token theft.",
      "Split cloud deployment with the React + TypeScript frontend hosted on Vercel and the stateful Socket.io API running on Railway.",
    ],
    metrics: ["Socket.io Sync", "HTTP-only JWT", "Vercel + Railway"],
    techStack: [
      { name: "React", iconKey: "react" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "Tailwind CSS", iconKey: "tailwindcss" },
      { name: "Node.js", iconKey: "nodejs" },
      { name: "Express", iconKey: "express" },
      { name: "WebSockets", iconKey: "websocket" },
      { name: "JWT", iconKey: "jwt" },
    ],
    githubUrl: "https://github.com/abhishekverma4063",
    liveUrl: "https://youtube-watch-party-frontend-4utc.vercel.app/signup",
  },
  {
    id: "docs-prompt",
    title: "DocsPrompt",
    subtitle: "Collaborative Document Editor & Prompt Repository",
    category: "Real-Time",
    featured: true,
    status: "Completed",
    summary:
      "Real-time collaborative document workspace and structured AI prompt repository powered by Spring Boot, WebSockets, and Redis Pub/Sub message brokering.",
    architectureHighlights: [
      "Leveraged Redis Pub/Sub channels to fan out collaborative editing deltas across clients with minimal latency.",
      "Implemented persistent document versioning and prompt metadata storage using Hibernate ORM with MySQL.",
      "Applied core and advanced Java concurrency patterns to safely handle simultaneous room broadcasts and edits.",
    ],
    metrics: ["Redis Pub/Sub", "Hibernate ORM", "Multi-User"],
    techStack: [
      { name: "Java", iconKey: "java" },
      { name: "Spring Boot", iconKey: "springboot" },
      { name: "WebSockets", iconKey: "websocket" },
      { name: "Redis", iconKey: "redis" },
      { name: "Hibernate ORM", iconKey: "hibernate" },
      { name: "MySQL", iconKey: "mysql" },
    ],
    githubUrl: "https://github.com/abhishekverma4063",
  },
  {
    id: "enterprise-attendance",
    title: "Enterprise Attendance System",
    subtitle: "Geofenced & Biometric Backend Platform",
    category: "Backend",
    featured: true,
    status: "Completed",
    summary:
      "Multi-module Java Spring Boot backend for enterprise workforce attendance tracking featuring geofencing validation and facial recognition integration.",
    architectureHighlights: [
      "Designed modular REST APIs tailored for consumption by a cross-platform Flutter mobile client.",
      "Integrated coordinate-based geofencing boundary checks to enforce authorized on-site check-in windows.",
      "Connected facial recognition verification hooks to deter proxy attendance and maintain auditable check-in logs.",
    ],
    metrics: ["Multi-Module", "Geofencing API", "Flutter Client"],
    techStack: [
      { name: "Java", iconKey: "java" },
      { name: "Spring Boot", iconKey: "springboot" },
      { name: "REST APIs", iconKey: "api" },
      { name: "Security", iconKey: "security" },
      { name: "Flutter", iconKey: "flutter" },
    ],
    githubUrl: "https://github.com/abhishekverma4063",
  },
  {
    id: "velocity-motors",
    title: "Velocity Motors",
    subtitle: "Modern Automotive Showcase Platform",
    category: "Frontend",
    featured: true,
    status: "Production",
    summary:
      "Responsive, high-contrast automotive showcase web application built with Next.js, React, and Tailwind CSS, optimized for fast delivery on Vercel.",
    architectureHighlights: [
      "Crafted responsive vehicle showcase sections and fluid UI transitions using reusable React components and Tailwind CSS.",
      "Leveraged Next.js optimization patterns and edge deployment on Vercel for snappy page loads across mobile and desktop.",
    ],
    metrics: ["Responsive UI", "Vercel Edge"],
    techStack: [
      { name: "React", iconKey: "react" },
      { name: "Next.js", iconKey: "nextjs" },
      { name: "Tailwind CSS", iconKey: "tailwindcss" },
      { name: "Vercel", iconKey: "vercel" },
    ],
    githubUrl: "https://github.com/abhishekverma4063/velocity-motors",
  },
  {
    id: "directory-decor-suite",
    title: "Directory & Decor Suite",
    subtitle: "Employee Directory & Wedding Decor Management System",
    category: "Full-Stack",
    featured: true,
    status: "Completed",
    summary:
      "Full-stack CRUD management dashboards backed by MongoDB Atlas featuring categorized portfolios, inquiry capture workflows, and direct WhatsApp integration.",
    architectureHighlights: [
      "Built intuitive React dashboards for managing employee records, service categories, and curated event decor portfolios.",
      "Implemented REST API endpoints with MongoDB Atlas persistence for flexible document schemas and fast filtering.",
      "Streamlined customer conversion through inquiry forms paired with one-click WhatsApp outreach links.",
    ],
    metrics: ["MongoDB Atlas", "CRUD Dashboards", "WhatsApp Flow"],
    techStack: [
      { name: "React", iconKey: "react" },
      { name: "MongoDB", iconKey: "mongodb" },
      { name: "REST APIs", iconKey: "api" },
      { name: "JavaScript", iconKey: "javascript" },
    ],
    githubUrl: "https://github.com/abhishekverma4063",
  },
  {
    id: "abhishek-portfolio-cms",
    title: "My Portfolio — Dual-Mode Platform",
    subtitle: "Config-Driven & Live Admin Architecture",
    category: "Full-Stack",
    featured: true,
    status: "Production",
    summary:
      "Production Next.js portfolio featuring a protected /admin CMS, dual-mode Supabase + JSON persistence, versioned CV preview, Ctrl+K command palette, and Resend + WhatsApp contact routing.",
    architectureHighlights: [
      "Architected dual-mode data loading preferring Supabase PostgreSQL with automatic fallback to typed seed snapshots.",
      "Implemented HMAC-SHA256 signed HttpOnly cookie authentication protecting all /api/admin/* CRUD and CV endpoints.",
      "Built responsive executive UI with Framer Motion reorderable skill blocks, live GitHub telemetry, and dual-channel messaging.",
    ],
    metrics: ["Next.js App Router", "Admin CMS", "Vercel Edge"],
    techStack: [
      { name: "Next.js", iconKey: "nextjs" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "Tailwind CSS", iconKey: "tailwindcss" },
      { name: "Framer Motion", iconKey: "framer" },
      { name: "Vercel", iconKey: "vercel" },
    ],
    githubUrl: "https://github.com/abhishekverma4063/abhishek-portfolio",
    liveUrl: "https://abhishek-portfolio-gold-one.vercel.app/",
  },
];

// =============================================================================
// 6. EDUCATION
// =============================================================================
export const education: EducationItem[] = [
  {
    id: "aktu-btech",
    degree: "B.Tech in Computer Science & Engineering",
    institution: "Dr. A. P. J. Abdul Kalam Technical University (AKTU)",
    location: "Lucknow, India",
    period: "Aug 2022 – June 2026",
    gpa: "GPA: 7.94 / 10.0",
    highlights: [
      "Core coursework in Data Structures & Algorithms, Object-Oriented Programming, DBMS, Operating Systems, and Computer Networks.",
      "Applied engineering fundamentals to build distributed Spring Boot services, real-time WebSocket systems, and modern Next.js applications.",
    ],
  },
  {
    id: "mukularanyam-class-12",
    degree: "Higher Secondary Certificate (Class XII)",
    institution: "Mukularanyam English School",
    location: "Varanasi, India",
    period: "June 2021",
    gpa: "Grade: 67.8%",
    highlights: [
      "Completed Higher Secondary education with focus on Physics, Chemistry, and Mathematics.",
    ],
  },
  {
    id: "glorious-academy-class-10",
    degree: "Secondary School Certificate (Class X)",
    institution: "Glorious Academy",
    location: "Varanasi, India",
    period: "June 2019",
    gpa: "Grade: 80%",
    highlights: [
      "Completed Secondary School education with strong foundation in Mathematics, Science, and Computer Fundamentals.",
    ],
  },
];
