# Conventions

The working standard Phase 01 establishes and every later phase inherits. Short, imperative, and enforced by the pre-commit hook and the phase gate.

## (a) Component convention

- Follow the shadcn shape for every primitive: import `cn` from `src/lib/utils`, put a `data-slot` attribute on the root element, spread component props onto the element, and merge `className` **last** through `cn(base, className)`.
- Use `cva` for closed variant sets.
- One component per file.
- Do not add files under `src/components/ui/` in this phase: leaving `components.json` untouched keeps `npx shadcn@latest add <primitive>` resolving against the registry-free config.

## (b) Surfaces — semantic tokens only

- Section code writes semantic theme tokens only: `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-tertiary`, `text-tertiary-foreground`, `bg-primary`, `text-primary-foreground`, `text-muted-on-cream`.
- Never write a hex or oklch literal in a component.
- Never write a `dark:`-prefixed override — the token set already resolves the active theme.
- The dark-surface muted token (`--muted-foreground`) is prohibited on the cream and the green panels alike.
- On the cream panel (shell 5) use `text-muted-on-cream` (8.91:1); on the green panels (shells 3 and 6) use `text-tertiary-foreground` (5.03:1) or simply inherit the surface token.
- `text-muted-on-cream` on green measures 1.76:1 and is therefore prohibited there too.

## (c) No magic numbers

- Every radius, shadow, spacing, duration and threshold lives as a named CSS variable or a named TypeScript constant.
- The type roles carry all typographic values — a section never declares a size, weight, tracking or leading value itself.

## (d) Strict TypeScript

- No explicit `any`.
- `npx tsc --noEmit && npx next lint` must be green on every commit — the husky pre-commit hook runs both, so a type- or lint-breaking tree cannot enter history.

## (e) Layering

- Shell range: z-index 1–7.
- Grain overlay: 60, sitting under the chrome.
- Chrome: 70. Future cursor: 80.
- Instrumentation overlay: 90, the bare-numeric utility `z-90` (the same mechanism the grain and the chrome use). This layer is the dev-only `?debug=1` instrumentation overlay, readable only behind the query flag and never by a normal visitor. Page content must never use it.
- Entrance curtain: 85, the bare-numeric utility `z-85`, carried by exactly one element — `entrance-screen.tsx`'s curtain root. It sits above chrome 70 so the curtain covers the nav, and below instrumentation 90 so `?debug=1` stays readable during the entrance. It is not inside the shell range 1–7, so it does not breach the rule below.
- No other value may sit between the shell range and 60.
- A full-viewport overlay must keep pointer events disabled.
- The shell root must not clip its overflow.

## (f) Verification integrity

- A built-output assertion (grepping the compiled stylesheet) is only valid when paired with a **source-file assertion** that the mandated source actually uses the class.
- Tailwind's auto-detected scan set includes `.planning/**`: markdown is one of the default source extensions, so planning prose compiles into the shipped stylesheet. A passing grep against the built CSS therefore does not by itself prove the application source uses a class — pair it with a source-file assertion, or state the source boundary explicitly.
