# Vivek Pathak — Portfolio Design Spec ("Abyss & Aqua")

Single-page, dark, cinematic developer portfolio. Build: **Next.js + Tailwind CSS + React Three Fiber + GSAP (ScrollTrigger, SplitText, Flip) + Lenis**.
Frames: desktop 1440px, mobile 390px. Canvas: https://claude.ai/artifact/ANaNHgyBPtjJ8dFg7cnQnD

---

## 1. Colour tokens

| Token | Hex | Use | Contrast on bg |
|---|---|---|---|
| `bg` | `#050809` | Page background | — |
| `surface` | `#0B1114` | Cards, panels | — |
| `raised` | `#131C20` | Keycaps, hover fills | — |
| `border` | `#1E2B30` | 1px rules, card borders | — |
| `text` | `#E6F2F3` | Primary text | 17.6:1 |
| `muted` | `#8BA0A5` | Body/secondary text | 7.3:1 |
| `dim` | `#6F8488` | Indices, minor labels (bg/surface only) | 5.1:1 |
| `ink` | `#031413` | Text on aqua | 13.2:1 on aqua |
| `aqua` | `#3EF0E0` | **Single accent** — CTAs, links, active nav, particle links, one accent word per heading | 14.1:1 |
| `aqua-deep` | `#12B5A9` | Pressed states | 7.9:1 |
| `aqua-tint` | `rgba(62,240,224,0.10)` | Fills, rings | — |

**Skill group tints** (keyboard only, always paired with a dot + label):

| Group | Hex | Skills |
|---|---|---|
| Frontend | `#3EF0E0` | React, Next.js, TypeScript, React Native, Tailwind, Three.js |
| Backend | `#4FB6F0` | Laravel, PHP, Go, Node.js |
| Data | `#8CFFC9` | MySQL, PostgreSQL |
| DevOps / AI | `#9DB4FF` | Docker, AWS, OpenAI, n8n |

```js
// tailwind.config.js → theme.extend.colors
colors: {
  bg: '#050809', surface: '#0B1114', raised: '#131C20', line: '#1E2B30',
  fg: '#E6F2F3', muted: '#8BA0A5', dim: '#6F8488', ink: '#031413',
  aqua: { DEFAULT: '#3EF0E0', deep: '#12B5A9' },
  grp: { fe: '#3EF0E0', be: '#4FB6F0', data: '#8CFFC9', ai: '#9DB4FF' },
}
```

Film grain: SVG `feTurbulence` (fractalNoise, baseFrequency 0.85, 3 octaves) overlay, opacity 0.06–0.08, `mix-blend-mode: overlay`.

---

## 2. Typography

| Role | Font | Size / line-height | Tracking | Notes |
|---|---|---|---|---|
| Display XL (hero name) | Clash Display 800 | `clamp(56px, 13.4vw, 196px)` / 0.86 | −4.5% | Uppercase, nowrap |
| Display L (section titles) | Clash Display 800 | `clamp(52px, 7.4vw, 112px)` / 0.9 | −4.5% | Uppercase + one serif accent word |
| Display M (card titles) | Clash Display 700 | 34 / 1.1 | −3% | |
| Accent word | Instrument Serif Italic 400 | ≈1.18× the line it sits in | −1% | Lowercase, aqua |
| Body L (intro) | Geist 400 | 28 / 1.35 | −1% | |
| Body | Geist 400 | 16 / 1.65 | 0 | muted |
| Small | Geist 400 | 14 / 1.5 | 0 | |
| Label / section number | Geist Mono 400 | 11–13 | +12% | Uppercase, e.g. `01 / About` (number in aqua) |
| Tech tag | Geist Mono 400 | 11 | 0 | |

Loading: Clash Display via `next/font/local` (Fontshare files); Geist, Geist Mono, Instrument Serif via `next/font/google`. (Canvas previews use Archivo 800 @ 88% width as a Clash stand-in.)

---

## 3. Spacing, radius, grid

- Spacing scale (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96, 150.
- Page margin 48px desktop / 20px mobile. Section top padding 150px desktop / 104px mobile; bottom 120px / 64px.
- Desktop: max-width 1440, 12 columns, 24px gutter. Mobile: 4 columns, 16px gutter.
- Radius: 6 tags · 10 keycaps & monogram · 16–22 cards & panels · 28 contact stage · 999 pills/buttons.
- Touch targets ≥ 44px.

---

## 4. Components

**Buttons**
- Primary: aqua fill, ink text, 48px tall, pill. ("Let's talk →")
- Outline: 1px aqua border, aqua Geist Mono 13px, 44px, pill. ("Resume ↓" — downloads `/Vivek-Pathak-Resume.pdf`)
  - Hover: fill wipes up (clip-path 0.35s) → aqua bg, ink text, glow `0 0 24px rgba(62,240,224,.35)`, arrow nudges 2px down.
  - Pressed: `aqua-deep`, scale 0.97. Focus: 2px aqua outline, 4px offset.
- Text link: Geist Mono 13, `Live ↗` / `GitHub ↗`.
- Icon button: 44–48px circle, 1px border; hover fills aqua and rotates arrow −45°.

**Tags & chips**: tech tag (raised bg, 1px border, radius 6); status pill (pulsing aqua dot + "Available for work"); "Current" badge (aqua outline); category chip; filter tab group (pill track, active = aqua fill).

**Nav (fixed)**: "VP" monogram (44px, bordered square) · links About/Skills/Projects/Contact with mono indices 01–04 · Resume outline button. On scroll: `rgba(5,8,9,.72)` + `backdrop-filter: blur(14px)` + bottom border. Active link = text colour + 2px aqua underline.

**Scroll progress**: 2px aqua bar fixed at very top, glow, scaleX = page progress.

**Custom cursor**: 8px aqua dot → 44px ring on interactive · 76px "VIEW" ring on project media · 64px "DRAG" ring on 3D letters. Hidden on touch.

---

## 5. Sections

### 01 — Hero (desktop 1440×900 / mobile 390×844)
- Full-bleed particle network (aqua dots + thin links), dark radial vignette behind text, grain.
- Top row: status pill "● Available for work · New Delhi · local time" · "Portfolio ©2026".
- "Hi, I'm" (Geist 22) → **VIVEK PATHAK** (Display XL) → "Full stack *developer*" + big **8+** with "Years shipping web & mobile products".
- Bottom row: mono line `~/stack $ React · Next.js · Laravel · React Native · Go▌` · Scroll cue (mouse icon) · `28.61° N · 77.21° E`.
- Mobile: name stacked on two lines (96px), fewer particles, menu button + "CV" button.

### 02 — About + Skills (desktop / mobile)
- Title: "8+ YEARS OF *shipping*".
- Left: intro ("I build products end to end — from pixel-perfect interfaces to APIs, payments, and AI automations."), supporting line, 2×2 stat grid: **8+** years · **10K+** users served · **80%** performance gains · **500+** DSA problems.
- Experience timeline (newest first): Batra Numerro & Occult Yogis — Full Stack Developer (2025–Now, Current) · Versed Technology — Software Developer (2024–25) · Banao Technologies — Frontend Developer (2024) · Freelance (2023–Now) · **[2018–2023 Earlier roles — fill in to back up 8+ years]**.
- Right: "MY *toolkit*" — 3D mechanical keyboard (perspective rotateX 26°, rotateZ −3°), 16 skill keys + decor keys (⌘, ↵ Enter, FN, spacebar "8+ YRS · FULL STACK", →). Hovered key: drops 4px, aqua border, glow; "Used in" card above shows group + projects. Legend chips with counts.
- Mobile: keyboard → 3-column tappable flip-card grid (front: dot + name; back: "Used in").

### 03 — Selected work
- Title "SELECTED *work*" + filter tabs All 10 · Web 6 · Mobile 3 · 3D 1.
- 4 large cards (2×2): media area 440px on a 32px grid pattern, web apps in a minimal browser frame, mobile apps in phone frames.
  1. Occult Yogis — spiritual platform for 10K+ users — Laravel, React, TypeScript, MySQL
  2. Spiritual Warrior — React Native, Go
  3. Vastu Floor-Plan Analyzer — React Konva canvas with zoom, pan, grid overlays
  4. Materra — agritech: crop calendar, expense tracker — React Native, TypeScript
- Compact "More *builds*" list (hover-reveal preview): Ukiyo (React — chat, payments, booking) · CXO Incubator (React, TS, Tailwind) · 3D Mechanical Visualizer (React, Three.js) · CodePea (Next.js, Shadcn) · AlgoAnalyzer (Next.js) · Jellow (React Native, Firebase).
- Mobile: stacked cards; list rows tap to expand inline.

### 04 — Contact
- Title "LET'S BUILD *something*" + "Available for work · New Delhi".
- 3D stage (600px, radius 28): perspective floor grid, extruded letters "LET'S TALK" piled/thrown, one letter being dragged. Floating tiles: Mail (opens envelope on hover, click copies email → toast), LinkedIn, GitHub.
- Toast: light pill, aqua check, "Copied vkpathak2025@gmail.com".
- Fallback links: vkpathak2025@gmail.com · linkedin.com/in/vivek-pathak-a0a500251 · github.com/KumarVivekPathak.
- Footer: "Designed & built by Vivek Pathak · Next.js + Three.js · 2026" + back-to-top circle.
- Mobile: no physics — floating tiles, outlined "LET'S TALK" behind, tap mail to copy.

---

## 6. Motion spec (GSAP + R3F)

**Tokens**: ease `expo.out` = cubic-bezier(0.16,1,0.3,1); `power2.inOut`; press 0.12s · hover 0.3s · reveal 0.6–1.1s (stagger 0.035–0.1) · cinematic 1.8s.

**Preloader**: counter 000→100 (1.8s, tied to drei `useProgress`), bottom line scaleX = progress; at 100 counter slides up, panel clip-path wipes up (0.9s). Hero starts −0.3s overlap.

**Hero**: SplitText chars rise from yPercent 110 (stagger 0.035, 1.1s). Particles: one BufferGeometry → Points + LineSegments, 180 pts desktop / 60 mobile, simplex drift, link if d < 120px (alpha 1 − d/120). Cursor repel radius 140px, spring back 0.06/frame, nearby links brighten. Tech line swaps every 2.4s (scramble). Status dot pulse 1.6s.

**Hero → About storyboard** (hero pinned, end `+=120%`):
1. 0% — name holds.
2. 0→35% — each char samples ~40 points from its glyph (offscreen canvas); chars fade + blur, points get outward velocity + noise; tight links (d < 18px).
3. 35→100% — points relax into an even field (opacity 0.35, link 60px) as the About background; About title rises.

**Nav letter roll**: each letter = two stacked glyphs in a 1em mask; hover → yPercent −100, stagger 0.025, 0.5s; incoming glyph aqua. Active underline scaleX 0→1 (ScrollTrigger per section).

**About**: reveals at `top 75%`; counters 0→value 1.6s power3.out; timeline rail draws (scrubbed). Keyboard GLTF: hover cap drops 4mm in 0.12s, emissive aqua 0→0.8, board tilts ±4° to pointer; "Used in" via drei `<Html>`. Mobile flip rotateY 180° 0.5s.

**Projects**: tabs pill + re-flow via GSAP Flip (0.45s); cards enter clip-path inset(100% 0 0 0)→0, stagger 0.1. Card hover: lift −8px, border aqua 60%, screenshot swap through RGB-shift displacement shader (0.6s), arrow fills + rotates −45°, cursor "VIEW". List hover: preview trails cursor (quickTo 0.4s, ±4° tilt), title slides 12px, aqua.

**Contact**: letters = TextGeometry rigid bodies (@react-three/rapier), drop in stagger 0.08, pointer joint drag/throw. Tiles drei `<Float>` (speed 1.5, rotationIntensity 0.4). Mail hover: flap −160° (0.5s back.out), letter +24px. Click: clipboard → toast up 0.4s, hides after 2.4s (fallback: open mailto).

**Global**: Lenis lerp 0.1; cursor quickTo lerp 0.18. `prefers-reduced-motion`: no drift, no counters, instant reveals.

---

## 7. Content placeholders to fill
- Earlier roles (2018–2023) so the 8+ years claim matches the timeline.
- Real screenshots (Play Store / web) for project frames.
- Live / GitHub URLs per project.
- "Used in" projects for Node.js, PostgreSQL, Docker, AWS, OpenAI, n8n.
- Official LinkedIn / GitHub brand icons (canvas uses generic icons).