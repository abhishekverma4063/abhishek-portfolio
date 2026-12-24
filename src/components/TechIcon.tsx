import type { ComponentType } from "react";
import {
  SiApachemaven,
  SiClaude,
  SiCss,
  SiDocker,
  SiDotnet,
  SiExpress,
  SiFlutter,
  SiFramer,
  SiGit,
  SiGithub,
  SiHibernate,
  SiHtml5,
  SiIntellijidea,
  SiJavascript,
  SiJsonwebtokens,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiRailway,
  SiReact,
  SiRedis,
  SiSpring,
  SiSpringboot,
  SiSpringsecurity,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiWordpress,
} from "react-icons/si";
import { FaJava } from "react-icons/fa6";
import { VscVscode } from "react-icons/vsc";
import { TbBrandCSharp, TbSql } from "react-icons/tb";
import {
  Bot,
  Code2,
  Cpu,
  Database,
  Globe,
  KeyRound,
  Layers,
  LayoutGrid,
  Radio,
  Server,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { SkillCategory, TechIconKey } from "@/data/portfolio";
import { cn } from "@/lib/utils";

interface IconEntry {
  icon: ComponentType<{ className?: string }>;
  colorClass: string;
}

/**
 * Safe lookup map translating `iconKey` from `src/data/portfolio.ts`
 * into authentic brand icons from `react-icons` (with crisp fallback).
 */
const TECH_ICON_MAP: Record<TechIconKey, IconEntry> = {
  // Backend
  java: { icon: FaJava, colorClass: "text-[#f89820]" },
  springboot: { icon: SiSpringboot, colorClass: "text-[#6DB33F]" },
  springsecurity: { icon: SiSpringsecurity, colorClass: "text-[#6DB33F]" },
  spring: { icon: SiSpring, colorClass: "text-[#6DB33F]" },
  hibernate: { icon: SiHibernate, colorClass: "text-[#BCAE79]" },
  nodejs: { icon: SiNodedotjs, colorClass: "text-[#5FA04E]" },
  express: { icon: SiExpress, colorClass: "text-[#f4f4f5]" },
  csharp: { icon: TbBrandCSharp, colorClass: "text-[#9B4F96]" },
  dotnet: { icon: SiDotnet, colorClass: "text-[#512BD4]" },
  api: { icon: Globe, colorClass: "text-[#fb7185]" },
  websocket: { icon: Radio, colorClass: "text-[#fb7185]" },

  // Frontend
  react: { icon: SiReact, colorClass: "text-[#61DAFB]" },
  nextjs: { icon: SiNextdotjs, colorClass: "text-[#f4f4f5]" },
  typescript: { icon: SiTypescript, colorClass: "text-[#3178C6]" },
  javascript: { icon: SiJavascript, colorClass: "text-[#F7DF1E]" },
  tailwindcss: { icon: SiTailwindcss, colorClass: "text-[#06B6D4]" },
  zustand: { icon: Layers, colorClass: "text-[#fb7185]" },
  framer: { icon: SiFramer, colorClass: "text-[#f4f4f5]" },
  html5: { icon: SiHtml5, colorClass: "text-[#E34F26]" },
  css3: { icon: SiCss, colorClass: "text-[#1572B6]" },

  // Databases & Caching
  mysql: { icon: SiMysql, colorClass: "text-[#4479A1]" },
  postgresql: { icon: SiPostgresql, colorClass: "text-[#4169E1]" },
  mongodb: { icon: SiMongodb, colorClass: "text-[#47A248]" },
  sqlserver: { icon: TbSql, colorClass: "text-[#CC2927]" },
  oracle: { icon: Database, colorClass: "text-[#F80000]" },
  redis: { icon: SiRedis, colorClass: "text-[#FF4438]" },

  // DevOps & Tools
  docker: { icon: SiDocker, colorClass: "text-[#2496ED]" },
  jwt: { icon: SiJsonwebtokens, colorClass: "text-[#d63aff]" },
  git: { icon: SiGit, colorClass: "text-[#F05032]" },
  github: { icon: SiGithub, colorClass: "text-[#f4f4f5]" },
  intellij: { icon: SiIntellijidea, colorClass: "text-[#FE315D]" },
  vscode: { icon: VscVscode, colorClass: "text-[#007ACC]" },
  maven: { icon: SiApachemaven, colorClass: "text-[#C71A36]" },
  pgadmin: { icon: Database, colorClass: "text-[#336791]" },
  vercel: { icon: SiVercel, colorClass: "text-[#f4f4f5]" },
  railway: { icon: SiRailway, colorClass: "text-[#f4f4f5]" },
  flutter: { icon: SiFlutter, colorClass: "text-[#02569B]" },
  wordpress: { icon: SiWordpress, colorClass: "text-[#21759B]" },
  security: { icon: ShieldCheck, colorClass: "text-[#fb7185]" },

  // AI Tools
  cursor: { icon: Bot, colorClass: "text-[#fb7185]" },
  claude: { icon: SiClaude, colorClass: "text-[#D97757]" },
  antigravity: { icon: Cpu, colorClass: "text-[#fb7185]" },
  sparkles: { icon: Sparkles, colorClass: "text-[#fb7185]" },

  // Fallback
  code: { icon: Code2, colorClass: "text-[#fb7185]" },
};

interface TechIconProps {
  iconKey: TechIconKey | string;
  className?: string;
  monochrome?: boolean;
}

export function TechIcon({
  iconKey,
  className,
  monochrome = false,
}: TechIconProps) {
  const entry =
    TECH_ICON_MAP[iconKey as TechIconKey] ?? TECH_ICON_MAP.code;
  const IconComponent = entry.icon;

  return (
    <IconComponent
      aria-hidden="true"
      className={cn(
        "h-3.5 w-3.5 shrink-0",
        monochrome ? "text-[#fb7185]" : entry.colorClass,
        className
      )}
    />
  );
}

const CATEGORY_ICON_MAP: Record<
  SkillCategory["iconKey"],
  ComponentType<{ className?: string }>
> = {
  server: Server,
  layout: LayoutGrid,
  database: Database,
  wrench: Wrench,
  sparkles: Sparkles,
};

export function CategoryIcon({
  iconKey,
  className,
}: {
  iconKey: SkillCategory["iconKey"];
  className?: string;
}) {
  const IconComponent = CATEGORY_ICON_MAP[iconKey] ?? KeyRound;
  return (
    <IconComponent
      aria-hidden="true"
      className={cn("h-5 w-5 text-[#fb7185]", className)}
    />
  );
}
