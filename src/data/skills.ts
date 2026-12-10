/**
 * Skills — the single source for the About section.
 * The globe, legend, ticker, detail pill and accessible buttons are all generated from
 * this array: add / remove / reorder entries here and nothing else needs to change.
 *
 * icon   = a simple-icons slug (https://simpleicons.org). Unknown slugs fall back to a
 *          text-only chip, so a typo never crashes the page.
 * usedIn = project names. Skills that share a project are joined by arcs on the globe.
 *          Leave it out (or empty) to hide the "Used in" line.
 */

export type SkillGroup = "frontend" | "backend" | "data" | "devops" | "ai";

export type Skill = {
  id: string;
  label: string;
  group: SkillGroup;
  icon?: string;
  usedIn?: string[];
};

export const SKILL_GROUPS: Record<SkillGroup, { label: string; color: string }> = {
  frontend: { label: "Frontend", color: "#3EF0E0" },
  backend: { label: "Backend", color: "#4FB6F0" },
  data: { label: "Data", color: "#8CFFC9" },
  devops: { label: "DevOps / AI", color: "#9DB4FF" },
  ai : { label: "AI", color: "#9DB4FF" },
};

/** The skill shown in the detail pill when nothing is hovered or selected. */
export const DEFAULT_SKILL_ID = "react";

const OCCULT = "Occult Yogis";
const AI_WORK = "AI agents & workflow automations";

export const skills: Skill[] = [
  // ── Frontend ──────────────────────────────────────────
  {
    id: "react",
    label: "React",
    group: "frontend",
    icon: "react",
    usedIn: [OCCULT, "Vastu Floor-Plan Analyzer", "Ukiyo", "CXO Incubator", "3D Mechanical Visualizer"],
  },
  { id: "nextjs", label: "Next.js", group: "frontend", icon: "nextdotjs", usedIn: ["CodePea", "AlgoAnalyzer", "Nexsheet"] },
  { id: "typescript", label: "TypeScript", group: "frontend", icon: "typescript", usedIn: [OCCULT, "Materra", "CXO Incubator"] },
  {
    id: "react-native",
    label: "React Native",
    group: "frontend",
    icon: "react",
    usedIn: ["Spiritual Warrior", "Materra", "Jellow"],
  },
  { id: "tailwind", label: "Tailwind CSS", group: "frontend", icon: "tailwindcss", usedIn: [OCCULT, "CXO Incubator"] },
  { id: "threejs", label: "Three.js", group: "frontend", icon: "threedotjs", usedIn: ["3D Mechanical Visualizer", "this portfolio"] },
  { id: "javascript", label: "JavaScript", group: "frontend", icon: "javascript" },
  { id: "html5", label: "HTML5", group: "frontend", icon: "html5" },
  { id: "css3", label: "CSS3", group: "frontend", icon: "css" },

  // ── Backend ───────────────────────────────────────────
  { id: "nodejs", label: "Node.js", group: "backend", icon: "nodedotjs" },
  { id: "express", label: "Express", group: "backend", icon: "express" },
  { id: "laravel", label: "Laravel", group: "backend", icon: "laravel", usedIn: [OCCULT] },
  { id: "php", label: "PHP", group: "backend", icon: "php", usedIn: [OCCULT] },
  { id: "go", label: "Go", group: "backend", icon: "go", usedIn: ["Spiritual Warrior"] },

  // ── Data ──────────────────────────────────────────────
  { id: "mysql", label: "MySQL", group: "data", icon: "mysql", usedIn: [OCCULT] },
  { id: "postgresql", label: "PostgreSQL", group: "data", icon: "postgresql" },
  { id: "mongodb", label: "MongoDB", group: "data", icon: "mongodb" },
  { id: "supabase", label: "Supabase", group: "data", icon: "supabase" },
  { id: "firebase", label: "Firebase", group: "data", icon: "firebase", usedIn: ["Jellow"] },

  // ── DevOps / AI ───────────────────────────────────────
  { id: "docker", label: "Docker", group: "devops", icon: "docker" },
  { id: "aws", label: "AWS", group: "devops", icon: "amazonwebservices" }, // not in simple-icons → text chip
  { id: "git", label: "Git", group: "devops", icon: "git" },
  { id: "linux", label: "Linux", group: "devops", icon: "linux" },
  { id: "openai", label: "OpenAI", group: "ai", icon: "openai", usedIn: [AI_WORK] }, // not in simple-icons → text chip
  { id: "n8n", label: "n8n", group: "ai", icon: "n8n", usedIn: [AI_WORK] },
];
