---
name: frontend-ui
description: Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, or applications. Generates creative, polished code that avoids generic AI aesthetics.
license: Original skill by Anthropic — https://github.com/anthropics/Codex/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md
---

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and creative choices.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

## Design Thinking

Before coding, understand the context and commit to a BOLD aesthetic direction:
- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick an extreme: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian, etc. There are so many flavors to choose from. Use these for inspiration but design one that is true to the aesthetic direction.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? What's the one thing someone will remember?

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work - the key is intentionality, not intensity.

Then implement working code (HTML/CSS/JS, React, Vue, etc.) that is:
- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

## Frontend Aesthetics Guidelines

Focus on:
- **Typography**: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics; unexpected, characterful font choices. Pair a distinctive display font with a refined body font.
- **Color & Theme**: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes.
- **Motion**: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions. Use scroll-triggering and hover states that surprise.
- **Spatial Composition**: Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.
- **Backgrounds & Visual Details**: Create atmosphere and depth rather than defaulting to solid colors. Add contextual effects and textures that match the overall aesthetic. Apply creative forms like gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, custom cursors, and grain overlays.

NEVER use generic AI-generated aesthetics like overused font families (Inter, Roboto, Arial, system fonts), cliched color schemes (particularly purple gradients on white backgrounds), predictable layouts and component patterns, and cookie-cutter design that lacks context-specific character.

Interpret creatively and make unexpected choices that feel genuinely designed for the context. No design should be the same. Vary between light and dark themes, different fonts, different aesthetics. NEVER converge on common choices (Space Grotesk, for example) across generations.

**IMPORTANT**: Match implementation complexity to the aesthetic vision. Maximalist designs need elaborate code with extensive animations and effects. Minimalist or refined designs need restraint, precision, and careful attention to spacing, typography, and subtle details. Elegance comes from executing the vision well.

Remember: Codex is capable of extraordinary creative work. Don't hold back, show what can truly be created when thinking outside the box and committing fully to a distinctive vision.

---

## Project-Specific Direction — Bike Riding & Weight Loss Tracker

The following overrides and extends the general guidance above for this specific project.

### Locked Aesthetic: Dark Athletic / Performance Dashboard

This is a **personal performance tracker** for a cyclist. The UI must feel like a premium
sports training tool — focused, data-forward, and motivating. Think Garmin Connect meets
a high-end cycling app. Not a generic SaaS dashboard.

- **Theme**: Dark mode only. Deep near-black backgrounds (`zinc-950` / `slate-950` range),
  not pure black. Layers of subtle elevation using `zinc-900`, `zinc-800`.
- **Accent color**: A single vivid accent — electric cyan (`#06b6d4`, Tailwind `cyan-500`)
  or performance orange (`#f97316`, Tailwind `orange-500`). Choose one and use it
  consistently for CTAs, active states, chart highlights, and streak indicators.
- **Typography**: Pair a strong geometric or condensed display font (e.g., Barlow Condensed,
  DIN, Bebas Neue) for stats/numbers with a clean readable font (e.g., DM Sans, Outfit)
  for body text. Numbers on the dashboard should feel BIG and athletic.
- **Data density**: This is a dashboard — embrace density. Use tight spacing for data
  rows, generous spacing only for hero stats and chart areas.

### Tailwind CSS Constraints

- **Use Tailwind CSS for all styling** — no inline styles, no CSS modules.
- Use `clsx` or `cn()` for conditional class merging.
- Prefer Tailwind's `dark:` variant is unnecessary — the app is dark-mode only; design
  directly in dark palette classes.
- Use CSS variables via Tailwind's `@layer base` only for chart colors and HR zone colors
  (these must be consistent across Recharts and Tailwind elements).

### Recharts Conventions

- All charts use dark backgrounds. Set `backgroundColor` to transparent; style the
  container with Tailwind.
- Chart colors must map to the 5 HR zones consistently across the entire app:
  - Zone 1 (Recovery): `#94a3b8` (slate-400)
  - Zone 2 (Aerobic Base): `#34d399` (emerald-400) — the target zone; make it stand out
  - Zone 3 (Tempo): `#fbbf24` (amber-400)
  - Zone 4 (Threshold): `#f97316` (orange-400)
  - Zone 5 (VO2 Max): `#f43f5e` (rose-500)
- `CartesianGrid` should use `stroke="#27272a"` (zinc-800) — subtle, not distracting.
- Tooltips should match the dark theme: dark background, no default white box.
- Always use `ResponsiveContainer` wrapping every chart.

### Component Tone by Section

| Section           | Tone                                                        |
|-------------------|-------------------------------------------------------------|
| Dashboard widgets | Bold stat numbers, tight labels, athletic energy            |
| Ride log form     | Clean, focused, minimal — get in and out fast               |
| Weight chart      | Calm, measured — progress over time, not anxiety-inducing   |
| Streak tracker    | High energy — celebrate consistency with animation          |
| Personal bests    | Trophy-case feel — each best deserves a moment of pride     |
| Nudge banners     | Urgent but not alarming — motivating, not guilt-tripping    |

### Motion Guidelines

- Page load: staggered fade-up on dashboard widgets (50ms delay increments).
- Streak counter: subtle pulse animation when current streak > 0.
- Personal best cards: brief scale-up on hover.
- Form submit: smooth loading spinner, then success checkmark transition.
- Keep all animations under 300ms. No looping animations except the streak pulse.
