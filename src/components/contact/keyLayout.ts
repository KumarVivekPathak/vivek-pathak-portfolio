/* Key layouts for the contact keyboard (3D desktop field + mobile DOM grid). */

export type ActionId = "mail" | "linkedin" | "github";

export type KeyDef = {
  id: string; // unique
  label: string; // legend printed on the key
  w: number; // width in key units
  x: number; // centre, world units (desktop) / column (mobile)
  z: number; // centre, world units (desktop) / row (mobile)
  chars: string[]; // KeyboardEvent.key values (lower-cased) that press this key
  action?: ActionId;
};

export const CONTACT = {
  email: "vkpathak2025@gmail.com",
  linkedin: "https://www.linkedin.com/in/vivek-pathak-a0a500251",
  github: "https://github.com/KumarVivekPathak",
} as const;

export const ACTIONS: Record<ActionId, { label: string; tip: string; color: string; srLabel: string }> = {
  mail: { label: "@ MAIL", tip: "SEND AN EMAIL", color: "#3EF0E0", srLabel: "Email Vivek" },
  linkedin: { label: "in LINKEDIN", tip: "OPEN LINKEDIN", color: "#4FB6F0", srLabel: "Open LinkedIn profile" },
  github: { label: "GH GITHUB", tip: "OPEN GITHUB", color: "#8CFFC9", srLabel: "Open GitHub profile" },
};

/** Size of one key unit in world space, and the gap between keys. */
export const UNIT = 1;
export const GAP = 0.1;

/* Legend → physical keys. Single characters map to themselves. */
const SPECIAL: Record<string, string[]> = {
  "⌫": ["backspace"],
  "↵": ["enter"],
  "⇧": ["shift"],
  "⇥": ["tab"],
  caps: ["capslock"],
  esc: ["escape"],
  del: ["delete"],
  ctrl: ["control"],
  opt: ["alt"],
  cmd: ["meta"],
  "→": ["arrowright"],
  "←": ["arrowleft"],
  "": [" "], // space bar (no legend)
};

const charsFor = (label: string) =>
  SPECIAL[label] ?? (label.length === 1 || /^F\d+$/.test(label) ? [label.toLowerCase()] : []);

/* ── Desktop: 6 rows, each 15 units wide (wider than the stage, so it reads as a close-up). ──
 * [legend, width?, action?] — row 0 is the back (function) row. */
type RowSpec = [string, number?, ActionId?][];

const DESKTOP_ROWS: RowSpec[] = [
  [["esc", 1.5], ["F1"], ["F2"], ["F3"], ["F4"], ["F5"], ["F6"], ["F7"], ["F8"], ["F9"], ["F10"], ["F11"], ["F12"], ["del", 1.5]],
  [["`"], ["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-"], ["="], ["⌫", 2]],
  [["⇥", 1.5], ["Q"], ["W"], ["E"], ["R"], ["T"], ["Y"], ["U"], ["I"], ["O"], ["P"], ["["], ["]"], ["\\", 1.5]],
  [["caps", 1.75], ["A"], ["S"], ["D"], ["F"], ["G"], ["H"], ["J"], ["K"], ["L"], [";"], ["'"], ["↵", 2.25]],
  [["⇧", 2.25], ["Z"], ["X"], ["C"], ["", 2, "mail"], ["", 2, "linkedin"], ["", 2, "github"], ["."], ["/"], ["⇧", 1.75]],
  [["fn"], ["ctrl"], ["opt"], ["cmd", 1.25], ["", 7.5], ["cmd", 1.25], ["opt"], ["→"]],
];

const buildDesktop = (): KeyDef[] => {
  const keys: KeyDef[] = [];
  DESKTOP_ROWS.forEach((row, r) => {
    const total = row.reduce((sum, [, w = 1]) => sum + w, 0);
    let cursor = -total / 2;
    row.forEach(([label, w = 1, action], c) => {
      keys.push({
        id: action ?? (label === "" ? "space" : `${label}-${r}-${c}`),
        label: action ? ACTIONS[action].label : label,
        w,
        x: (cursor + w / 2) * UNIT,
        z: (r - 3) * UNIT, // back row z = -3 … front row z = 2
        chars: action ? [] : charsFor(label),
        action,
      });
      cursor += w;
    });
  });
  return keys;
};

export const DESKTOP_KEYS = buildDesktop();

/* ── Mobile: 4 × 6 grid (contains every key of the LET'S TALK intro). ── */
const MOBILE_GRID = ["Q", "W", "E", "R", "T", "Y", "A", "S", "D", "F", "G", "H", "Z", "X", "C", "J", "K", "L", "1", "2", "'", "", "⌫", "↵"];

export const MOBILE_KEYS: KeyDef[] = MOBILE_GRID.map((label, i) => ({
  id: label === "" ? "space" : `${label}-m${i}`,
  label: label === "" ? "␣" : label,
  w: 1,
  x: i % 6,
  z: Math.floor(i / 6),
  chars: charsFor(label),
}));

/** The intro presses these legends in order while the terminal types "let's talk". */
export const INTRO = [..."let's talk"];
