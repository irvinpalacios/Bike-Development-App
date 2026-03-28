Design System Specification: Kinetic Precision
1. Overview & Creative North Star
Creative North Star: The Kinetic Editorial
This design system moves away from the sterile, "SaaS-blue" dashboard aesthetic. Instead, it draws inspiration from high-end cycling journals and professional telemetry overlays. The goal is to create a "Kinetic Editorial" experience—a system that feels as fast as a carbon-fiber racing bike and as precise as a power meter.
We break the "standard template" look through intentional asymmetry and tonal depth. By utilizing extreme typographic scales and high-intensity color pops against a deep, obsidian-like foundation, we transform raw data into a motivating, premium narrative. The interface shouldn't just show stats; it should feel like a high-performance engine.
---
2. Colors
Our palette is designed for high-performance environments—readable at a glance during a high-intensity interval session.
Color Strategy
Primary (`#f4ffc8`) & Primary Container (`#cffc00`): These represent the "Flow State." Use the vibrant Neon Green (`primary-container`) for active states and critical performance metrics.
Secondary (`#ff7346`): The "Anaerobic Zone." Reserved for high-heart-rate alerts, peak power outputs, and urgent calls to action.
Tertiary (`#81ecff`): The "Recovery Zone." Used for cooling down, hydration tracking, and data visualization related to aerobic stability.
The Rules of Engagement
The "No-Line" Rule: 1px solid borders are strictly prohibited for sectioning. Structural boundaries must be defined solely through background color shifts. For example, a `surface-container-low` section should sit on a `surface` background to create a "block" without a wireframe feel.
Surface Hierarchy & Nesting: Treat the UI as physical layers. Use the `surface-container` tiers (Lowest to Highest) to define importance. A primary stat card should be `surface-container-highest`, while the background of the feed is `surface`.
The "Glass & Gradient" Rule: To elevate the "High-End" feel, use Glassmorphism for floating navigation or quick-action overlays. Use `surface` colors at 60-80% opacity with a `backdrop-filter: blur(20px)`.
Signature Textures: Apply subtle linear gradients (e.g., `primary` to `primary-container`) on main CTAs. This creates a "glow" effect that mimics the backlit displays of high-end bike computers.
---
3. Typography
Typography is our primary tool for expressing "Performance." We pair the technical, sharp edges of Space Grotesk with the clean, functional legibility of Manrope.
Display (Space Grotesk): For the "Big Numbers"—Watts, BPM, and Speed. Use `display-lg` (3.5rem) to make performance data feel heroic.
Headlines (Space Grotesk): Used for section titles. The intentional wide apertures of Space Grotesk provide a modern, "tech-brutalist" edge.
Body (Manrope): For coaching advice and workout descriptions. Manrope’s geometric but friendly nature balances the aggression of the display type.
Labels (Lexend): Reserved for technical metadata (e.g., "KCAL," "CADENCE," "ZONE 4"). Lexend’s mathematical clarity ensures stats are readable even when the user is mid-sprint.
---
4. Elevation & Depth
In this system, depth is a function of light and tone, not shadows and lines.
The Layering Principle: Stack `surface-container` tiers to create hierarchy.
Base: `surface` (`#100f00`)
Content Area: `surface-container-low` (`#151400`)
Interactive Card: `surface-container-high` (`#222100`)
Ambient Shadows: Standard drop shadows are forbidden. If a floating element (like a FAB) is required, use a highly diffused shadow (30px-50px blur) at 8% opacity. The shadow color must be a tinted version of our `on-surface` (`#fbf7b1`), creating a natural ambient glow rather than a muddy "gray" shadow.
The "Ghost Border" Fallback: If accessibility requires a container edge, use a "Ghost Border." Apply the `outline-variant` token at 15% opacity. It should be felt, not seen.
Glassmorphism: Use for persistent headers or floating workout controls. This keeps the "Kinetic" energy of the data moving underneath the UI as the user scrolls.
---
5. Components
Buttons
Primary: Pill-shaped (`rounded-full`). Background: `primary-container` (`#cffc00`), Text: `on-primary-fixed` (`#3b4a00`). No border.
Secondary: `rounded-full`. Background: `transparent`, Border: `outline-variant` at 20% opacity. Text: `primary`.
State Change: On hover/active, apply a subtle scale (0.98) and increase the intensity of the gradient background.
Chips (Data Tags)
Use for "Workout Type" or "Muscle Group."
Style: `surface-container-highest` background with `label-md` typography. Use `rounded-sm` for a more "rugged/industrial" feel compared to the rounded buttons.
Cards & Lists
The "No Divider" Rule: Never use lines to separate list items. Use a `1.5` (0.3rem) vertical spacing shift or a slight color shift (`surface-container-low` vs `surface-container-highest`) to define rows.
Data Cards: Use `display-sm` for the primary metric and `label-sm` for the unit, positioned asymmetrically to create visual interest.
Input Fields
High-Performance Inputs: Background should be `surface-container-lowest`. The active state should not use a border; instead, use a 2px bottom-bar of `primary-container`.
Error States: Use `error` (`#ff7351`) for the text and `error_container` for the background of the input field to create a "warning light" effect.
Special Component: The Telemetry Ribbon
A horizontal, scrolling list of real-time stats. Use `surface-bright` for the background with a `backdrop-blur` to allow the map or workout video to bleed through.
---
6. Do’s and Don’ts
Do
Do lean into asymmetry. Align a headline to the left and a data point to the far right with significant whitespace between.
Do use the `primary-fixed-dim` for "off" states in toggles, maintaining the neon hue without the "lit" intensity.
Do use large spacing values (e.g., `16` or `20`) to allow high-intensity colors to breathe.
Do treat "Empty States" as editorial opportunities. Large `headline-lg` text with a `primary` color pop.
Don’t
Don’t use 100% black (`#000000`) for backgrounds. Use our `surface` (`#100f00`) to maintain tonal depth and richness.
Don’t use standard "Material Design" shadows. They look "cheap" in a high-end editorial context.
Don’t mix roundedness. Use `full` for interactive elements (buttons) and `sm` or `md` for structural containers (cards) to create a distinct visual "language."
Don’t use dividers. If you feel you need a line, you actually need more whitespace.