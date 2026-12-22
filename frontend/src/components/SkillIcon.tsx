import type { ComponentType } from "react";
import {
  SiAuth0,
  SiC,
  SiClerk,
  SiCloudflare,
  SiCplusplus,
  SiDocker,
  SiExpress,
  SiFramer,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiGooglegemini,
  SiJavascript,
  SiJsonwebtokens,
  SiModelcontextprotocol,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiOllama,
  SiOpenai,
  SiPostgresql,
  SiPostman,
  SiPrisma,
  SiReact,
  SiRender,
  SiTailwindcss,
  SiThemoviedatabase,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import { FaAws } from "react-icons/fa";
import {
  BookOpen,
  Bot,
  Boxes,
  Code2,
  Cpu,
  Database,
  HardDrive,
  Layers,
  ShieldCheck,
  Video,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";

interface SkillIconEntry {
  Icon: ComponentType<{ className?: string }>;
  colorClass: string;
}

const SKILL_ICON_MAP: Record<string, SkillIconEntry> = {
  // Programming Languages
  C: { Icon: SiC, colorClass: "text-[#5C6BC0] dark:text-[#A8B9CC]" },
  "C++": { Icon: SiCplusplus, colorClass: "text-[#00599C] dark:text-[#659AD2]" },
  JavaScript: { Icon: SiJavascript, colorClass: "text-[#D4A017] dark:text-[#F7DF1E]" },
  TypeScript: { Icon: SiTypescript, colorClass: "text-[#3178C6]" },

  // Frontend
  React: { Icon: SiReact, colorClass: "text-[#0891B2] dark:text-[#61DAFB]" },
  "Next.js": { Icon: SiNextdotjs, colorClass: "text-[#202124] dark:text-white" },
  "Tailwind CSS": { Icon: SiTailwindcss, colorClass: "text-[#06B6D4]" },
  "Framer Motion": { Icon: SiFramer, colorClass: "text-[#0055FF] dark:text-[#7DA6FF]" },
  Zustand: { Icon: Layers, colorClass: "text-[#764ABC] dark:text-[#A78BFA]" },

  // Backend & APIs
  "Node.js": { Icon: SiNodedotjs, colorClass: "text-[#339933] dark:text-[#66BB6A]" },
  "Express.js": { Icon: SiExpress, colorClass: "text-[#202124] dark:text-[#e8eaed]" },
  "REST APIs": { Icon: Webhook, colorClass: "text-[#34A853]" },
  "TMDB API": { Icon: SiThemoviedatabase, colorClass: "text-[#01B4E4]" },

  // Databases & ORMs
  PostgreSQL: { Icon: SiPostgresql, colorClass: "text-[#4169E1] dark:text-[#759CFF]" },
  Neon: { Icon: Database, colorClass: "text-[#00A870] dark:text-[#00E599]" },
  Prisma: { Icon: SiPrisma, colorClass: "text-[#2D3748] dark:text-[#e8eaed]" },
  MongoDB: { Icon: SiMongodb, colorClass: "text-[#47A248]" },
  "Vector DBs": { Icon: Boxes, colorClass: "text-[#D97706] dark:text-[#F9AB00]" },

  // AI Engineering
  Ollama: { Icon: SiOllama, colorClass: "text-[#202124] dark:text-white" },
  "Local LLMs": { Icon: Cpu, colorClass: "text-[#0F9D58] dark:text-[#34D399]" },
  RAG: { Icon: BookOpen, colorClass: "text-[#4285F4]" },
  "AI Agents": { Icon: Bot, colorClass: "text-[#0F9D58] dark:text-[#34D399]" },
  MCP: { Icon: SiModelcontextprotocol, colorClass: "text-[#202124] dark:text-white" },
  FastMCP: { Icon: Zap, colorClass: "text-[#D97706] dark:text-[#FBBF24]" },
  "OpenAI-Compatible API": { Icon: SiOpenai, colorClass: "text-[#202124] dark:text-white" },
  "Gemini API": { Icon: SiGooglegemini, colorClass: "text-[#4E86F6]" },

  // Authentication & Realtime
  Clerk: { Icon: SiClerk, colorClass: "text-[#6C47FF] dark:text-[#9C82FF]" },
  NextAuth: { Icon: ShieldCheck, colorClass: "text-[#A142F4]" },
  OAuth: { Icon: SiAuth0, colorClass: "text-[#EB5424]" },
  JWT: { Icon: SiJsonwebtokens, colorClass: "text-[#D63AFF]" },
  GetStream: { Icon: Video, colorClass: "text-[#005FFF] dark:text-[#5C9BFF]" },
  Inngest: { Icon: Workflow, colorClass: "text-[#6366F1] dark:text-[#818CF8]" },

  // DevOps & Cloud
  "Cloudflare R2": { Icon: SiCloudflare, colorClass: "text-[#F38020]" },
  "S3-Compatible Architecture": { Icon: HardDrive, colorClass: "text-[#EA580C] dark:text-[#FF9900]" },
  Docker: { Icon: SiDocker, colorClass: "text-[#2496ED]" },
  AWS: { Icon: FaAws, colorClass: "text-[#D97706] dark:text-[#FF9900]" },
  "GitHub Actions": { Icon: SiGithubactions, colorClass: "text-[#2088FF]" },
  Vercel: { Icon: SiVercel, colorClass: "text-[#202124] dark:text-white" },
  Render: { Icon: SiRender, colorClass: "text-[#0D9488] dark:text-[#46E3B7]" },

  // Tools
  Git: { Icon: SiGit, colorClass: "text-[#F05032]" },
  GitHub: { Icon: SiGithub, colorClass: "text-[#202124] dark:text-white" },
  Postman: { Icon: SiPostman, colorClass: "text-[#FF6C37]" },
};

const SkillIcon = ({ skill, className = "w-4 h-4 shrink-0" }: { skill: string; className?: string }) => {
  const entry = SKILL_ICON_MAP[skill];
  if (!entry) {
    return <Code2 className={`${className} text-[#5f6368] dark:text-[#9aa0a6]`} />;
  }
  const { Icon, colorClass } = entry;
  return <Icon className={`${className} ${colorClass}`} />;
};

export default SkillIcon;
