# Vivek Pathak — Developer Portfolio: Tech Stack & Project Spec

> Single-page, dark-themed, interactive portfolio for **Vivek Pathak — Full Stack Developer (New Delhi)**.
> Built with **Next.js + Tailwind CSS + Three.js (React Three Fiber)**.

---

## 1. Goals

- Make a strong first impression on recruiters and clients within 5 seconds (name, role, stack).
- Show front-end craft (particles, 3D, motion) **and** full-stack depth (real projects, measurable impact).
- Stay fast: Lighthouse 90+ on desktop, usable on low-end mobile, accessible with reduced motion.
- Easy to update: projects and skills live in typed data files.

---

## 2. Page Structure (one continuous scroll)

| # | Section | Anchor | Key interaction |
|---|---------|--------|-----------------|
| — | Navbar (fixed) | — | Letter-roll hover, magnetic pull, active-section underline, Resume download |
| 1 | Hero | `#home` | Particle network + name rendered as particles |
| ↓ | Hero → About transition | — | Name breaks into particle clusters on scroll (scrubbed) |
| 2 | About + Skills | `#about` | Stat counters, timeline, **3D skills keyboard** |
| 3 | Projects | `#projects` | Device-framed case-study cards, filters, hover distortion |
| 4 | Contact | `#contact` | **Full 3D physics scene** (throwable letters, 3D icons) |
| — | Footer | — | Credits, back-to-top |

### 2.1 Navbar
- Left: `VP` monogram. Center/right: About · Skills · Projects · Contact.
- Right: **Resume ↓** button (lime outline) → `public/Vivek_Pathak_Resume.pdf`
  ```tsx
  <a href="/Vivek_Pathak_Resume.pdf" download>Resume</a>
  ```
- Hover: each letter rolls up and a duplicate rolls in from below (staggered per letter, GSAP SplitText or CSS).
- Slight magnetic effect toward the cursor; underline grows on the active section (IntersectionObserver).
- Becomes semi-transparent with backdrop blur after scrolling past the hero.

### 2.2 Hero
- Copy: small "Hi, I'm" → **VIVEK PATHAK** (huge, Clash Display) → "Full stack *developer*" ("developer" in lime Instrument Serif italic).
- Background: particle network. Particles drift with noise-based motion, link with thin lines when within a distance threshold, unlink when they move apart, so clusters form and break naturally.
- Extras:
  - Cursor repels particles; click triggers a shockwave burst.
  - Preloader: 000 → 100 counter while particles assemble into the name.
  - Status line: `New Delhi · <live local time> · Available for work` with pulsing lime dot.
  - Rotating mono line: `React · Next.js · Laravel · React Native · Go`.
  - "Scroll" cue at the bottom.

### 2.3 Hero → About transition (signature moment)
- Name text is sampled into particle positions (draw text on an offscreen 2D canvas → read pixels → point positions).
- Scroll progress (GSAP ScrollTrigger, `scrub: true`) drives a shader uniform `uProgress` 0 → 1:
  - 0 = particles form the name
  - 0.3–0.7 = particles scatter with curl-noise turbulence into clusters
  - 1 = particles settle as the ambient background network of About
- Scrolling back up re-forms the name.
- Cheap fallback (mobile / reduced motion): SplitText characters fly apart with random rotation + blur + fade.

### 2.4 About + Skills
**Left column**
- `01 / About` label, short intro: *"I build products end to end — from pixel-perfect interfaces to APIs, payments, and AI automations."*
- Animated stat counters: **2.5+ years** · **10K+ users served** · **80% performance gains** · **500+ DSA problems**.
- Experience timeline:
  - Banao Technologies — Frontend Developer (Feb–Apr 2024)
  - Versed Technology — Software Developer (Apr 2024 – Jun 2025)
  - Batra Numerro & Occult Yogis — Full Stack Developer (Jul 2025 – Present)
  - Freelance — Full Stack Developer (Jun 2023 – Present)

**Right column — 3D skills keyboard (primary idea)**
- A 3D mechanical keyboard; each keycap = one skill logo/label.
- Hover: key presses down, lime glow, small card shows "Used in: …".
- Drag to tilt the whole keyboard (drei `PresentationControls`).
- Keycap tint by category: Frontend · Backend · Data · DevOps/AI.
- Alternative idea: rotating sphere of skill badges that flip on hover.
- Mobile: tappable grid of flip cards.

**Skills list (from resume)**
| Category | Skills |
|---|---|
| Languages | JavaScript, TypeScript, PHP, Go, SQL, HTML5, CSS3, C, C++ |
| Frontend | React.js, Next.js, React Native, Tailwind CSS, Shadcn UI, Three.js, React Konva, HTML5 Canvas |
| Backend | Node.js, Express.js, Laravel, REST APIs, Webhooks |
| Databases | MySQL, PostgreSQL, MongoDB, Supabase, Firebase |
| Automation & AI | OpenAI API, Claude, n8n, Zapier, Make, Pabbly Connect |
| DevOps & Cloud | Docker, AWS, Linux, Git, GitHub |
| Tools | Postman, Jira, Jest, VS Code, Android Studio |

### 2.5 Projects
- `02 / Selected work` with filter tabs: **All · Web · Mobile · 3D**.
- Card format:
  - Mobile apps → phone frame with Play Store screenshots.
  - Web apps → minimal browser frame with page screenshot.
  - Title, one-line brief, mono tech tags, **Live** / **GitHub** links.
- Hover: WebGL image distortion/ripple + swap to a 2nd screenshot, card lift, lime arrow.
- Top 4 as large cards, the rest in a compact hover-reveal list.

| Project | Type | Tech | Brief |
|---|---|---|---|
| Occult Yogis | Web | Laravel, React, TypeScript, MySQL, Tailwind | Spiritual platform serving 10K+ users, built end to end |
| Vastu Floor-Plan Analyzer | Web | React, React Konva, HTML5 Canvas | Floor-plan rendering, zoom/pan, grid overlays, colour-coded zones |
| Spiritual Warrior | Mobile | React Native, Go | Product listings, details, related services |
| Materra | Mobile | React Native, TypeScript | Agritech app: crop calendar + expense tracker for farmers |
| Ukiyo | Web | React.js | Chat, payments, booking |
| CXO Incubator Scorecards | Web | React, TypeScript, Tailwind | Questionnaire assessments with automated scoring |
| 3D Mechanical Visualizer | 3D | React, Three.js | Interactive 3D engineering models |
| CodePea | Web | Next.js, TypeScript, Shadcn UI | Online code editor — write, compile, run (https://codepea.vercel.app/) |
| AlgoAnalyzer | Web | Next.js, TypeScript, Shadcn UI | Step-by-step sorting/backtracking visualizer (https://algo-analyzer-phi.vercel.app/) |
| Jellow | Mobile | React Native, Firebase, Firestore | Android chat app with media sharing (https://github.com/KumarVivekPathak/jellow) |

> ⚠️ Get employer/client permission before showing screenshots of internal tools (e.g. Nexsheet, incentive system). Blur data or describe without screenshots if needed.

### 2.6 Contact (full 3D)
- Heading: "Let's build *something*".
- 3D physics scene (`@react-three/rapier`):
  - Large 3D letters **LET'S TALK** fall and pile up; visitors can grab and throw them.
  - Floating 3D icons: Mail, LinkedIn, GitHub — click opens the link.
  - Hover Mail → 3D envelope opens; click copies email + toast, plus `mailto:` link.
- Optional form: name, email, message → Resend via Server Action; on submit a paper plane flies off.
- Always-visible plain links (accessibility + SEO):
  - Email: vkpathak2025@gmail.com
  - LinkedIn: https://www.linkedin.com/in/vivek-pathak-a0a500251/
  - GitHub: https://github.com/KumarVivekPathak
- Mobile: floating icons only (no physics).

---

## 3. Design System

### 3.1 Colours — "Ink & Volt" (primary)
| Token | Hex | Use |
|---|---|---|
| `bg` | `#08080A` | Page background |
| `surface` | `#111114` | Cards, sections |
| `raised` | `#1C1C21` | Hover / elevated cards |
| `line` | `#26262B` | Borders, dividers |
| `fg` | `#EDEDEF` | Primary text |
| `muted` | `#8A8A93` | Secondary text |
| `volt` | `#C8FF3D` | Accent — use sparingly (hovers, links, particles, one word per heading) |

**Alternative — "Deep Space":** bg `#05060A`, surface `#0E1018`, raised `#181B26`, text `#E8EAF2`, muted `#8B8FA3`, accent gradient `#38E1FF → #8B5CF6`.

### 3.2 Typography
| Role | Font | Source | Use |
|---|---|---|---|
| Display | Clash Display (600/700) | Fontshare → `next/font/local` (fallback: Space Grotesk 700) | Name, section titles |
| Accent | Instrument Serif *italic* | Google Fonts | One accent word per heading |
| Body | Geist | Google Fonts / `geist` package | Paragraphs, UI |
| Mono | Geist Mono / JetBrains Mono | Google Fonts | Labels, tags, section numbers |

Type scale (desktop): Hero name `clamp(4rem, 14vw, 13rem)` · H2 `clamp(2.5rem, 6vw, 5rem)` · Body `1.125rem` · Labels `0.75rem` mono, letter-spacing `0.08em`.

### 3.3 Tailwind v4 tokens — `app/globals.css`
```css
@import "tailwindcss";

@theme {
  --color-bg: #08080A;
  --color-surface: #111114;
  --color-raised: #1C1C21;
  --color-line: #26262B;
  --color-fg: #EDEDEF;
  --color-muted: #8A8A93;
  --color-volt: #C8FF3D;

  --font-display: var(--font-clash), "Space Grotesk", sans-serif;
  --font-serif: var(--font-instrument), serif;
  --font-sans: var(--font-geist), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), monospace;
}

html { background: var(--color-bg); color: var(--color-fg); }
::selection { background: var(--color-volt); color: var(--color-bg); }
```

### 3.4 Motion principles
- Easing: `power3.out` / `expo.out` for reveals; durations 0.6–1.2s.
- Scroll-linked effects use `scrub`, never time-based, so they feel physical.
- One "hero" interaction per section — don't stack effects.
- Respect `prefers-reduced-motion`: disable particles/physics, keep fades.

---

## 4. Tech Stack

| Area | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | SSR/SSG, `next/font`, `next/image`, Vercel deploy |
| Styling | **Tailwind CSS v4** | Tokens via `@theme`, fast iteration |
| 3D renderer | **three** + **@react-three/fiber** | Declarative Three.js in React |
| 3D helpers | **@react-three/drei** | `View`, `Text3D`, `PresentationControls`, `Float`, `Environment` |
| Post-processing | **@react-three/postprocessing** | Bloom glow on particles / keycaps |
| Physics | **@react-three/rapier** | Throwable letters & icons in Contact |
| Particles | **Custom GPU particles (shader points) in R3F** | Needed for name → clusters morph. (`@tsparticles/react` is a quick option for a basic network, but not for the morph; avoid the unmaintained `particles.js`.) |
| Scroll & animation | **GSAP** + **ScrollTrigger** + **SplitText** + **@gsap/react** | Scrubbed transitions, letter-roll nav, counters |
| Smooth scroll | **Lenis** | Smooth, syncs with ScrollTrigger |
| UI motion (optional) | **Motion** (Framer Motion) | Filter transitions, toasts |
| Email (optional) | **Resend** + Server Actions | Contact form |
| Utilities | `clsx`, `tailwind-merge` | Class composition |
| Analytics (optional) | Vercel Analytics / Speed Insights | Track visits & performance |
| Hosting | **Vercel** | Zero-config Next.js deploy, custom domain |

### 4.1 Install
```bash
npx create-next-app@latest vivek-portfolio --ts --tailwind --app --eslint --src-dir
cd vivek-portfolio

npm i three @react-three/fiber @react-three/drei @react-three/postprocessing @react-three/rapier
npm i gsap @gsap/react lenis
npm i clsx tailwind-merge geist
npm i -D @types/three

# optional
npm i motion resend
```

---

## 5. Folder Structure

```
src/
├─ app/
│  ├─ layout.tsx            # fonts, metadata, Lenis provider, global canvas
│  ├─ page.tsx              # sections in order
│  ├─ globals.css           # Tailwind @theme tokens
│  └─ actions/contact.ts    # (optional) Resend server action
├─ components/
│  ├─ nav/Navbar.tsx
│  ├─ nav/RollLink.tsx      # letter-roll hover link
│  ├─ ui/MagneticButton.tsx
│  ├─ ui/Cursor.tsx
│  ├─ ui/Preloader.tsx
│  ├─ sections/Hero.tsx
│  ├─ sections/About.tsx
│  ├─ sections/Projects.tsx
│  ├─ sections/Contact.tsx
│  └─ sections/Footer.tsx
├─ three/
│  ├─ GlobalCanvas.tsx      # single <Canvas> + drei <View.Port />
│  ├─ particles/ParticleField.tsx
│  ├─ particles/textToPoints.ts
│  ├─ particles/shaders/particle.vert.glsl
│  ├─ particles/shaders/particle.frag.glsl
│  ├─ skills/Keyboard.tsx
│  ├─ skills/Keycap.tsx
│  └─ contact/PhysicsScene.tsx
├─ data/
│  ├─ projects.ts           # typed project list
│  ├─ skills.ts             # typed skills + categories
│  └─ experience.ts
├─ hooks/
│  ├─ useReducedMotion.ts
│  ├─ useIsMobile.ts
│  └─ useActiveSection.ts
└─ lib/
   ├─ gsap.ts               # register ScrollTrigger, SplitText once
   └─ cn.ts
public/
├─ Vivek_Pathak_Resume.pdf
├─ projects/<slug>/1.webp, 2.webp
├─ models/                  # compressed .glb (if any)
└─ fonts/ClashDisplay-*.woff2
```

### 5.1 Data shape — `src/data/projects.ts`
```ts
export type Project = {
  slug: string;
  title: string;
  type: "web" | "mobile" | "3d";
  brief: string;
  tech: string[];
  images: string[];        // first = default, second = hover
  live?: string;
  github?: string;
  featured?: boolean;
};
```

---

## 6. Performance & Accessibility Checklist

- [ ] Load all 3D with `dynamic(() => import(...), { ssr: false })`.
- [ ] **One WebGL canvas** for the whole page using drei `<View>` (avoids context limits).
- [ ] Particle count: ~4,000 desktop / ~800 mobile; cap `dpr` at `[1, 1.5]`.
- [ ] Pause rendering when a section is off-screen (`frameloop="demand"` / visibility checks).
- [ ] Compress models with `gltf-transform` (Draco/Meshopt); textures as WebP/KTX2.
- [ ] Images via `next/image`, WebP/AVIF, explicit sizes.
- [ ] `prefers-reduced-motion` → static hero, no physics, simple fades.
- [ ] All interactive 3D elements have DOM fallbacks (real links, real text).
- [ ] Keyboard navigable nav and links; visible focus states (lime ring).
- [ ] Colour contrast AA for body text (`#EDEDEF` / `#8A8A93` on `#08080A`).
- [ ] Metadata: title, description, Open Graph image, `sitemap.xml`, `robots.txt`.
- [ ] Target Lighthouse: Performance 90+, Accessibility 95+, SEO 100.

---

## 7. Build Roadmap

| Phase | Work | Output |
|---|---|---|
| 0 | Get designs from Claude Design, finalise palette & fonts | Approved mockups |
| 1 | Scaffold Next.js, Tailwind tokens, fonts, Lenis, Navbar (roll hover), Resume button | Working shell |
| 2 | Hero: particle network + cursor interaction + preloader | Live hero |
| 3 | Name-to-particles + scroll-scrubbed break-up transition | Signature transition |
| 4 | About: intro, counters, timeline | About content |
| 5 | Skills 3D keyboard + hover states + mobile grid | 3D skills |
| 6 | Projects: data file, device frames, filters, hover distortion | Projects section |
| 7 | Contact: physics scene, copy-email, links, optional form | 3D contact |
| 8 | Reduced-motion + mobile fallbacks, performance pass, SEO | Production-ready |
| 9 | Deploy to Vercel, custom domain, analytics | Live site |

---

## 8. Content To Prepare

- [ ] Resume PDF → `public/Vivek_Pathak_Resume.pdf`
- [ ] 2 screenshots per project (web pages / Play Store screens), 1600px wide, WebP
- [ ] Permission for any employer/client project screenshots
- [ ] Short intro paragraph (2–3 lines) + one-line tagline
- [ ] Skill logos (SVG) for keycaps
- [ ] OG image (1200×630) for link previews
- [ ] Domain name (e.g. `vivekpathak.dev`)

---

## 9. Inspiration References

| Site | What to learn |
|---|---|
| stabondar.com | Motion polish, nav hover, scroll transitions |
| brittanychiang.com | Clear résumé-first structure |
| bruno-simon.com | Bold 3D concept |
| joshwcomeau.com | Small delightful interactions |
| rauno.me | Micro-interaction craft |

> Use these for ideas only — build original effects rather than copying any site.