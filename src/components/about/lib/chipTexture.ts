import * as THREE from "three";
import { SKILL_GROUPS, type Skill } from "@/data/skills";
import type { SkillIcon } from "./skillIcons";

/**
 * Each globe chip is one plane with a canvas texture: dark-glass pill, group-coloured
 * border, simple-icons logo and the label in Geist Mono. Two textures per skill (idle /
 * hot) are drawn once and swapped on hover, so there is no DOM and no text layout per frame.
 */

/** Chip size in CSS px before scaling into world units (GLOBE.chipHeight sets the world size). */
const CHIP_PX = { height: 40, fontSize: 13, icon: 15, padX: 13, gap: 8, glow: 14 };
const SCALE = 3; // canvas px per CSS px (crisp on retina + when zoomed by hover)

export type ChipTextures = { idle: THREE.CanvasTexture; hot: THREE.CanvasTexture; aspect: number };

const hexA = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

/** The family next/font registered for Geist Mono (e.g. "'Geist Mono', 'Geist Mono Fallback'"). */
export function monoFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim();
  return v || "ui-monospace, monospace";
}

function drawChip(skill: Skill, icon: SkillIcon | null, family: string, hot: boolean) {
  const { height, fontSize, icon: iconSize, padX, gap, glow } = CHIP_PX;
  const color = SKILL_GROUPS[skill.group].color;
  const font = `500 ${fontSize * SCALE}px ${family}`;

  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = font;
  const textW = measure.measureText(skill.label).width / SCALE;
  const innerW = padX * 2 + (icon ? iconSize + gap : 0) + textW;
  const w = innerW + glow * 2;
  const h = height + glow * 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * SCALE);
  canvas.height = Math.ceil(h * SCALE);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);

  const x = glow;
  const y = glow;
  const r = height / 2;
  const pill = () => {
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, innerW - 1, height - 1, r);
  };

  // Glass body (+ outer glow when hot).
  if (hot) {
    ctx.shadowColor = hexA(color, 0.75);
    ctx.shadowBlur = glow * SCALE * 0.8;
  }
  pill();
  ctx.fillStyle = hot ? "rgba(16, 28, 32, 0.95)" : "rgba(11, 17, 20, 0.85)";
  ctx.fill();
  ctx.shadowBlur = 0;

  // Top sheen.
  const sheen = ctx.createLinearGradient(0, y, 0, y + height);
  sheen.addColorStop(0, "rgba(255,255,255,0.08)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  pill();
  ctx.fillStyle = sheen;
  ctx.fill();

  // Border.
  pill();
  ctx.lineWidth = hot ? 1.5 : 1;
  ctx.strokeStyle = hexA(color, hot ? 1 : 0.4);
  ctx.stroke();

  // Logo (simple-icons paths are drawn in a 24×24 box).
  let cursor = x + padX;
  if (icon) {
    ctx.save();
    ctx.translate(cursor, y + (height - iconSize) / 2);
    ctx.scale(iconSize / 24, iconSize / 24);
    ctx.fillStyle = icon.color;
    ctx.fill(new Path2D(icon.path));
    ctx.restore();
    cursor += iconSize + gap;
  }

  // Label.
  ctx.font = `500 ${fontSize}px ${family}`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = hot ? "#FFFFFF" : "#E6F2F3";
  ctx.fillText(skill.label, cursor, y + height / 2 + 0.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, aspect: w / h };
}

export function createChipTextures(skill: Skill, icon: SkillIcon | null, family: string): ChipTextures {
  const idle = drawChip(skill, icon, family, false);
  const hot = drawChip(skill, icon, family, true);
  return { idle: idle.tex, hot: hot.tex, aspect: idle.aspect };
}

/** Full chip height (incl. glow padding) relative to the pill height — used to size planes. */
export const CHIP_HEIGHT_RATIO = (CHIP_PX.height + CHIP_PX.glow * 2) / CHIP_PX.height;
