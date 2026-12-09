// Server-side only: imported by the About section server component, never by client code.
import * as simpleIcons from "simple-icons";
import type { Skill } from "@/data/skills";

/** A resolved logo: the 24×24 SVG path and the colour to draw it in. */
export type SkillIcon = { path: string; color: string };
export type SkillIconMap = Record<string, SkillIcon | null>;

type SimpleIcon = { slug: string; path: string; hex: string };

let bySlug: Map<string, SimpleIcon> | undefined;

/** Brand colour when it reads on the dark chip, otherwise the site's text colour. */
const legibleColor = (hex: string) => {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.12 ? `#${hex}` : "#E6F2F3";
};

/**
 * Looks up each skill's simple-icons slug on the server, so only the handful of paths we
 * use reach the browser (not the whole 3,000-icon package). Unknown slug → null (text chip).
 */
export function resolveSkillIcons(list: Skill[]): SkillIconMap {
  if (!bySlug) {
    bySlug = new Map();
    for (const value of Object.values(simpleIcons) as unknown[]) {
      const icon = value as Partial<SimpleIcon> | null;
      if (icon && typeof icon.slug === "string" && icon.path && icon.hex) bySlug.set(icon.slug, icon as SimpleIcon);
    }
  }
  const out: SkillIconMap = {};
  for (const s of list) {
    const icon = s.icon ? bySlug.get(s.icon) : undefined;
    out[s.id] = icon ? { path: icon.path, color: legibleColor(icon.hex) } : null;
  }
  return out;
}
