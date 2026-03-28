# General Coding Rules

These rules apply to all code written in this project.

---

## Language

- **Use TypeScript for everything.** No plain `.js` files in `client/src/` or `server/src/`.
- All function parameters, return types, component props, API payloads, and DB row types
  must be explicitly typed.
- Avoid `any`. Use `unknown` and narrow with type guards where needed.

---

## Component Design

- **Keep React components small and focused.** One component = one responsibility.
- If a component file exceeds ~150 lines, split it into smaller sub-components.
- Co-locate related files: a component and its types can live in the same folder.
- Use named exports, not default exports, for components (easier to refactor).

---

## Comments

- **Always comment non-obvious logic.** This includes:
  - Heart rate zone calculations
  - Calorie burn estimation formulas
  - Streak calculation logic
  - Any date math or timezone handling
- Use JSDoc-style comments for utility functions.
- Do not over-comment obvious code (e.g., `// set count to 0` above `const count = 0`).

---

## Styling

- **Use Tailwind CSS for all styling.** No inline `style={{}}` props, no CSS Modules,
  no styled-components.
- Keep Tailwind class strings readable — break long class strings onto multiple lines
  using template literals or `clsx`/`cn` helper if needed.
- Use consistent spacing and color tokens; avoid arbitrary values unless necessary.

---

## Architecture Changes

- **Always ask before making architectural changes.** This includes:
  - Adding or renaming folders in `client/src/` or `server/src/`
  - Changing database schema
  - Adding new npm dependencies
  - Changing API contract (endpoint paths, request/response shapes)
- Propose the change, explain the reason, and wait for approval before implementing.

---

## General Best Practices

- Prefer `const` over `let`; avoid `var`.
- Use `async/await` over raw `.then()` chains.
- Handle errors explicitly — no silent `catch` blocks that swallow errors.
- Keep route handlers thin; move business logic into service/utility functions.
- Write self-documenting variable names. Avoid abbreviations unless widely understood
  (e.g., `hr` for heart rate is fine in this domain).
