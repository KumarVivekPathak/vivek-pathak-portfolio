/**
 * Skills — the single source for the About section.
 * The globe, ticker and accessible buttons are all generated from this array:
 * add / remove / reorder entries here and nothing else needs to change.
 *
 * icon   = a simple-icons slug (https://simpleicons.org). Unknown slugs fall back to a
 *          text-only chip, so a typo never crashes the page.
 * usedIn = project names. Skills that share a project are joined by arcs on the globe.
 *          Leave it out for a skill with no arcs.
 */

export type SkillGroup = "frontend" | "backend" | "data" | "devops" | "ai";

export type Skill = {
  id: string;
  label: string;
  group: SkillGroup;
  icon?: string;
  usedIn?: string[];
};

export const SKILL_GROUPS: Record<
  SkillGroup,
  { label: string; color: string }
> = {
  frontend: { label: "Frontend", color: "#3EF0E0" },
  backend: { label: "Backend", color: "#4FB6F0" },
  data: { label: "Data", color: "#8CFFC9" },
  devops: { label: "DevOps", color: "#9DB4FF" },
  ai: { label: "AI", color: "#C79BFF" },
};

const OCCULT = "Occult Yogis";
const AI_WORK = "AI agents & workflow automations";

export const skills: Skill[] = [
  // ── Frontend ──────────────────────────────────────────
  {
    id: "react",
    label: "React",
    group: "frontend",
    icon: "react",
    usedIn: [
      OCCULT,
      "Vastu Floor-Plan Analyzer",
      "Ukiyo",
      "CXO Incubator",
      "3D Mechanical Visualizer",
    ],
  },
  {
    id: "nextjs",
    label: "Next.js",
    group: "frontend",
    icon: "nextdotjs",
    usedIn: ["CodePea", "AlgoAnalyzer", "Nexsheet", "Portfolio"],
  },
  {
    id: "typescript",
    label: "TypeScript",
    group: "frontend",
    icon: "typescript",
    usedIn: [OCCULT, "Materra", "CXO Incubator", "Portfolio"],
  },
  {
    id: "react-native",
    label: "React Native",
    group: "frontend",
    icon: "react",
    usedIn: ["Spiritual Warrior", "Materra", "Jellow"],
  },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    group: "frontend",
    icon: "tailwindcss",
    usedIn: [OCCULT, "CXO Incubator", "Portfolio"],
  },
  {
    id: "threejs",
    label: "Three.js",
    group: "frontend",
    icon: "threedotjs",
    usedIn: ["3D Mechanical Visualizer", "Portfolio"],
  },
  {
    id: "javascript",
    label: "JavaScript",
    group: "frontend",
    icon: "javascript",
    usedIn: ["Folksmint"],
  },
  {
    id: "html5",
    label: "HTML5",
    group: "frontend",
    icon: "html5",
    usedIn: [
      OCCULT,
      "CXO Incubator",
      "Portfolio",
      "Vastu Floor-Plan Analyzer",
      "3D Mechanical Visualizer",
      "TBN",
      "Folksmint",
    ],
  },
  {
    id: "css3",
    label: "CSS3",
    group: "frontend",
    icon: "css",
    usedIn: [
      OCCULT,
      "CXO Incubator",
      "Portfolio",
      "Vastu Floor-Plan Analyzer",
      "3D Mechanical Visualizer",
      "TBN",
      "Folksmint",
    ],
  },

  // ── Backend ───────────────────────────────────────────
  {
    id: "nodejs",
    label: "Node.js",
    group: "backend",
    icon: "nodedotjs",
    usedIn: ["TBN", "Folksmint"],
  },
  {
    id: "express",
    label: "Express",
    group: "backend",
    icon: "express",
    usedIn: ["TBN", "Folksmint"],
  },
  {
    id: "laravel",
    label: "Laravel",
    group: "backend",
    icon: "laravel",
    usedIn: [OCCULT, "TBN"],
  },
  {
    id: "php",
    label: "PHP",
    group: "backend",
    icon: "php",
    usedIn: [OCCULT, "TBN"],
  },
  {
    id: "go",
    label: "Go",
    group: "backend",
    icon: "go",
    usedIn: ["Spiritual Warrior", "TBN", OCCULT],
  },

  // ── Data ──────────────────────────────────────────────
  {
    id: "mysql",
    label: "MySQL",
    group: "data",
    icon: "mysql",
    usedIn: [OCCULT, "TBN"],
  },
  {
    id: "postgresql",
    label: "PostgreSQL",
    group: "data",
    icon: "postgresql",
    usedIn: [OCCULT, "TBN"],
  },
  {
    id: "mongodb",
    label: "MongoDB",
    group: "data",
    icon: "mongodb",
    usedIn: ["Folksmint"],
  },
  {
    id: "supabase",
    label: "Supabase",
    group: "data",
    icon: "supabase",
    usedIn: ["CXO Incubator"],
  },
  {
    id: "firebase",
    label: "Firebase",
    group: "data",
    icon: "firebase",
    usedIn: ["Jellow", "Spiritual Warrior"],
  },

  // ── DevOps ────────────────────────────────────────────
  {
    id: "docker",
    label: "Docker",
    group: "devops",
    icon: "docker",
    usedIn: ["Spiritual Warrior", "TBN", OCCULT],
  },
  {
    id: "aws",
    label: "AWS",
    group: "devops",
    usedIn: ["Spiritual Warrior", "TBN", OCCULT],
  },
  {
    id: "git",
    label: "Git",
    group: "devops",
    icon: "git",
    usedIn: ["CXO Incubator", "Spiritual Warrior", "TBN", OCCULT],
  },
  {
    id: "linux",
    label: "Linux",
    group: "devops",
    icon: "linux",
    usedIn: ["Portfolio", "Folksmint", "3D Mechanical Visualizer"],
  },

  // ── AI ────────────────────────────────────────────────
  { id: "openai", label: "OpenAI", group: "ai", usedIn: [AI_WORK] }, // no simple-icons logo → text chip
  {
    id: "n8n",
    label: "n8n",
    group: "ai",
    icon: "n8n",
    usedIn: [AI_WORK, OCCULT, "TBN", "Folksmint"],
  },
];
