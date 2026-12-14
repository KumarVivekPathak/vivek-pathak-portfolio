/**
 * Projects — the single source for section 03.
 * The section renders this array in order; rows alternate media-left / media-right.
 * Images: either a static import (`import cover from "../../public/projects/x.webp"`, gives size
 * + blur info for free) or a plain path string under /public (e.g. "/projects/x.webp").
 * A missing image shows an "IMAGE COMING SOON" placeholder instead of a broken icon.
 */
import VatuToolImg from "../../public/projects/vastuToolImg.webp";
import OYToolImg from "../../public/projects/OccultYogis.webp";
import CXOIncubator from "../../public/projects/CXOIncubator.webp";
import MechanicalVisualizer from "../../public/projects/3dmechanicalVis.webp";
import CodePea from "../../public/projects/codepea.webp";
import AlgoAnalyser from "../../public/projects/algoAnalyser.webp";
import general from "../../public/projects/general.jpg";
import ukiyo from "../../public/projects/ukiyo.webp";
import type { StaticImageData } from "next/image";

/** A static image import or a path string under /public. */
export type ProjectImageSrc = string | StaticImageData;

export type ProjectCategory = "web" | "mobile" | "3d";

export type Project = {
  id: string; // url-safe slug; reserved for a future details page
  title: string;
  category: ProjectCategory; // decides how the image is framed
  description: string; // 2–4 sentences shown in the overlapping card
  tech: string[]; // shown as mono tags
  image: {
    src: ProjectImageSrc;
    alt: string;
  };
  screens?: ProjectImageSrc[]; // optional extra screenshots (max 2); with 2, each capsule gets its own image
  links?: {
    live?: string;
    playStore?: string;
    github?: string;
  };
};

export const projects: Project[] = [
  {
    id: "occult-yogis",
    title: "Occult Yogis Platform",
    category: "web",
    description:
      "A spiritual learning platform serving 10K+ users, built end to end — frontend, backend, REST APIs and database. Built with Laravel and MySQL on the backend and React, TypeScript and Tailwind CSS on the frontend, with ongoing performance work that sped up the app by over 80%.",
    tech: ["Laravel", "PHP", "MySQL", "React", "TypeScript", "Tailwind CSS"],
    image: { src: OYToolImg, alt: "Occult Yogis platform home page" },
    links: { live: "https://www.occultyogis.com/" },
  },
  {
    id: "vastu-floor-plan-analyzer",
    title: "Vastu Floor-Plan Analyzer",
    category: "web",
    description:
      "An interactive canvas tool for analysing floor plans. Users upload a plan and work on it with zoom and pan controls, grid overlays, geometric shapes and colour-coded Vastu zones, all rendered on HTML5 Canvas with React Konva.",
    tech: ["React", "React Konva", "HTML5 Canvas", "TypeScript"],
    image: { src: VatuToolImg, alt: "Floor plan with Vastu grid overlay" },
  },
  {
    id: "spiritual-warrior",
    title: "Spiritual Warrior",
    category: "mobile",
    description:
      "A mobile app built with React Native and a Go backend, featuring product listings, product details and related services, with reusable components and smooth navigation.",
    tech: ["React Native", "Go", "TypeScript"],
    image: { src: general, alt: "Spiritual Warrior app product listing screen" },
    screens: ["/projects/spiritual-warrior/screen-2.webp"],
  },
  {
    id: "materra",
    title: "Materra — Agritech App",
    category: "mobile",
    description:
      "An agritech app for farmers. Its crop calendar covers every activity from pre-sowing to harvest with completion tracking, and an expense tracker shows spending by activity across the crop cycle.",
    tech: ["React Native", "TypeScript"],
    image: { src: general, alt: "Materra crop calendar screen" },
    screens: ["/projects/materra/screen-2.webp"],
  },
  {
    id: "ukiyo",
    title: "Ukiyo",
    category: "web",
    description:
      "A web application where I led frontend development, building chat, payments and booking features in React and working with the backend team on API changes.",
    tech: ["React", "JavaScript", "REST APIs"],
    image: { src: ukiyo, alt: "Ukiyo web app" },
  },
  {
    id: "cxo-incubator",
    title: "CXO Incubator Scorecards",
    category: "web",
    description:
      "Websites and interactive scorecard apps for a leadership coaching company: questionnaire-based assessments with automatic score calculation.",
    tech: ["React", "TypeScript", "Tailwind CSS"],
    image: { src: CXOIncubator, alt: "CXO Incubator assessment scorecard" },
    links: { live: "https://cxoincubator.com/" },
  },
  {
    id: "3d-mechanical-visualizer",
    title: "3D Mechanical Visualizer",
    category: "3d",
    description:
      "A browser-based 3D visualization tool for mechanical engineering models, with custom 3D models, interactive views and responsive UI built with React and Three.js.",
    tech: ["React", "Three.js"],
    image: { src: MechanicalVisualizer, alt: "3D mechanical model in the browser" },
  },
  {
    id: "codepea",
    title: "CodePea",
    category: "web",
    description:
      "An online code editor where users write, compile and run code in multiple languages and see the output instantly, with dark and light themes and a responsive Shadcn UI.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Shadcn UI"],
    image: { src: general, alt: "CodePea online code editor" },
    links: { live: "https://codepea.vercel.app/" },
  },
  {
    id: "algoanalyzer",
    title: "AlgoAnalyzer",
    category: "web",
    description:
      "An interactive platform that explains sorting and backtracking algorithms through step-by-step animations.",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Shadcn UI"],
    image: { src: AlgoAnalyser, alt: "AlgoAnalyzer sorting visualization" },
    links: {
      live: "https://algo-analyzer-phi.vercel.app/",
      github: "https://github.com/KumarVivekPathak/algoAnalyzer",
    },
  },
  {
    id: "jellow",
    title: "Jellow",
    category: "mobile",
    description:
      "An Android chat app built with React Native, with text messaging and image sharing, using Cloud Firestore as the database and Firebase for backend services.",
    tech: ["React Native", "JavaScript", "Firebase", "Cloud Firestore"],
    image: { src: general, alt: "Jellow chat screen" },
    links: { github: "https://github.com/KumarVivekPathak/jellow" },
  },
];
