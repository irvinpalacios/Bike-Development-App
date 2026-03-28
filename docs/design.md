# Design System Strategy: Kinetic Energy & Tonal Depth

## 1. Overview & Creative North Star: "The Pulse of Momentum"
This design system is engineered to move. It rejects the static, clinical nature of traditional health apps in favor of a **High-Velocity Editorial** aesthetic. We are not just tracking data; we are visualizing kinetic energy.

**The Creative North Star: Kinetic Neon.**
The interface should feel like a high-performance engine at night—dark, sophisticated, and illuminated by the glow of its own power. We break the "template" look through intentional asymmetry, where data points "break" the container edges, and typography scales are pushed to extremes to create a sense of urgency and reward. This is a "Dopamine-First" architecture designed to make every logged activity feel like a victory.

---

## 2. Colors: High-Voltage Contrast
Our palette is rooted in a "Midnight" foundation, allowing our neon accents to vibrate with intensity.

*   **Primary (`#FF5D23`):** The engine. Use for high-action triggers and critical momentum metrics.
*   **Secondary (`#CCFF00`):** The reward. Reserved for success states, completed goals, and positive upward trends.
*   **Tertiary (`#8B5CF6`):** The rhythm. Used for recovery, variety, and secondary data streams.

### The "No-Line" Rule
Standard 1px borders are strictly prohibited for sectioning. They create visual friction and "trap" the eye. Instead:
*   **Background Shifts:** Separate sections using transitions between `surface` (#0e0e0f) and `surface_container_low` (#131314).
*   **Tonal Transitions:** Use soft, 50px–100px radial gradients of `primary_container` at 5% opacity to "spotlight" specific areas of the screen.

### Surface Hierarchy & Nesting
Treat the UI as a series of nested physical layers. 
1.  **Base:** `surface_dim` (The road).
2.  **Section:** `surface_container` (The cockpit).
3.  **Active Card:** `surface_bright` (The illuminated dashboard).
By nesting a `surface_bright` element inside a `surface_container_low` parent, we create depth through luminosity rather than structural lines.

### The "Glass & Gradient" Rule
To achieve a "Charged" feel, use **Glassmorphism** for floating action buttons and modal overlays. Apply `surface_variant` at 60% opacity with a 20px `backdrop-filter: blur()`. For CTAs, apply a linear gradient from `primary` to `primary_container` at a 135-degree angle to simulate directional light.

---

## 3. Typography: Speed & Authority
We utilize a dual-font system to balance high-energy performance with legible data.

*   **Display & Headlines (Lexend):** These must be set with a slight **italic/oblique skew** (approx. 8-10 degrees) where possible to convey forward motion. Use `display-lg` (3.5rem) for daily goal totals to make the "Dopamine Hit" unavoidable.
*   **Body & Titles (Plus Jakarta Sans):** A clean, geometric companion that ensures high-density workout data remains readable. 
*   **Scale Intent:** Use `label-sm` (all caps, tracked out +10%) for metadata to give it an "instrument panel" feel, contrasting against the massive, bold Lexend headlines.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too heavy for this system. We use **Luminous Elevation**.

*   **The Layering Principle:** Stack `surface-container-lowest` cards on a `surface-container-low` section. The contrast in black levels creates a "recessed" or "raised" effect naturally.
*   **Ambient Glows:** Instead of black shadows, use "Glow Shadows." When an element is active (e.g., a "Start Workout" button), apply a shadow with a 24px blur using `primary` at 15% opacity. This makes the component appear to be emitting light onto the surface below.
*   **The "Ghost Border":** For input fields or cards that require containment, use `outline_variant` at **15% opacity**. It should be felt, not seen.
*   **Charged Progress:** Progress bars should never be flat. Apply a `box-shadow: 0 0 12px` using the `secondary` token to make the "Success" bar look like a neon tube.

---

## 5. Components: The Performance Kit

### Buttons (The Ignition)
*   **Primary:** `primary_fixed_dim` background, no border, `on_primary_fixed` (Black) text. Sharp corners on one side, `md` (0.75rem) roundedness on the other to create an asymmetrical "speed" shape.
*   **Tertiary:** Transparent background with a `Ghost Border`. Text in `primary`.

### Cards & Lists (The Stream)
*   **The Divider Ban:** Strictly forbid horizontal lines. Use `1.5rem` (Spacing-6) of vertical white space or a shift from `surface_container` to `surface_container_high` to delineate list items.
*   **Data Cards:** Use `display-sm` for the primary metric. The "Charged" progress bar sits at the very bottom of the card, bleeding edge-to-edge.

### Input Fields
*   **State:** Background should be `surface_container_highest`. On focus, the "Ghost Border" transitions to 100% opacity `primary`, accompanied by a subtle 4px `primary` outer glow.

### Kinetic Signature Components
*   **The Momentum Ring:** A large-scale circular progress indicator using a conic gradient of `primary` to `secondary`.
*   **Dopamine Toast:** A notification variant using `tertiary_container` with a high `backdrop-blur`, appearing with a "spring" animation from the bottom-right.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use asymmetrical layouts. Align text to the left but place key action buttons in floating, off-center positions.
*   **Do** use "Cyber Lime" (`secondary`) exclusively for positive reinforcement. It should represent "Fuel" and "Completion."
*   **Do** allow typography to overlap background elements or images to create an editorial, high-end feel.

### Don’t:
*   **Don’t** use 100% white text on the midnight background. Use `on_surface_variant` (#adaaab) for secondary text to reduce eye strain and maintain the "dark" atmosphere.
*   **Don’t** use standard "Material Design" shadows. If it doesn't look like it's glowing or naturally layered, it's too heavy.
*   **Don’t** use rounded corners on everything. Mix `none` (0px) for container tops and `xl` (1.5rem) for card bottoms to create a custom, technical look.