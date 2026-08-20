# Design

## Visual Theme

Dark, technical, high-contrast product UI. Inherits the Groupe Ingati identity (dark surfaces, bold uppercase type, one saturated green accent) but reworked for product density instead of marketing drama: no full-bleed photography, no oversized hero type, no dramatic negative space.

Color strategy: **Restrained** — near-black neutrals + one saturated green accent reserved for primary actions and "done" states.

## Color Palette

| Role | OKLCH | Approx hex | Usage |
|---|---|---|---|
| `--bg` | oklch(0.16 0.01 250) | #17181b | App background |
| `--surface` | oklch(0.21 0.012 250) | #212226 | Cards, panels, list rows |
| `--surface-raised` | oklch(0.26 0.014 250) | #2a2c31 | Hover/active rows, modals |
| `--border` | oklch(0.32 0.012 250) | #383a40 | Dividers, input borders |
| `--ink` | oklch(0.96 0.003 250) | #f3f3f4 | Primary text |
| `--ink-muted` | oklch(0.78 0.006 250) | #b8b9bd | Secondary text (still ≥4.5:1 on bg/surface) |
| `--accent` | oklch(0.74 0.19 141) | #8cc63f | Primary buttons, active states, progress, "done" |
| `--accent-ink` | oklch(0.16 0.02 141) | #12210a | Text on accent (dark, for contrast) |
| `--danger` | oklch(0.62 0.19 25) | #d5533a | Overdue / destructive actions |
| `--warning` | oklch(0.78 0.15 85) | #d9a13a | Due soon |

Accent is used sparingly: primary CTA, checked-checkbox fill, progress bars, and status pills for "done". Never used decoratively (no gradients, no accent borders as default).

## Logo mark

O símbolo (círculo sólido com recorte triangular, tipo "montanha") é a marca
real do Groupe Ingati, reproduzida em SVG (`src/components/IngatiMark.tsx`)
como uma máscara — o triângulo é um recorte de verdade (transparente), não
uma forma sobreposta, então funciona sobre qualquer fundo. Usado em
`AppShell` (sidebar) e `Login` (auth card) preenchido com `--accent`, e no
favicon (`public/favicon.svg`, versão estática com hex fixo já que favicons
não resolvem custom properties). O nome do produto ("Checklist · Croquis et
Plans") ao lado do mark usa o mesmo ritmo tipográfico fino/bold do logotype
original ("GROUPE" fino, "INGATI" bold) — primeira palavra em peso regular,
o resto em peso bold/800.

## Typography

- **Headings / UI labels**: a bold geometric/grotesk sans (e.g. Inter, tight tracking on uppercase labels only — not on body). Mirrors the confident, bold-caps feel of the source site without the display-scale sizing.
- **Body / task text**: same family, regular weight, for consistency (single-family system — headings differentiate by weight/size, not by a second typeface).
- Scale: 12px (meta/labels, uppercase, tracked +0.02em) / 14px (body, default) / 16px (emphasized body) / 20-24px (section/project titles) / 28-32px (page title). No hero-scale type — this is a product, not a landing page.
- `text-wrap: pretty` on longer task descriptions.

## Layout

- App shell: left sidebar (projects/filters) + main content (task list for selected project) — standard product pattern, not a marketing page structure.
- Task rows, not cards: a task is a row (checkbox + title + meta), not a bordered card. Rows in a flat list read faster than a grid of cards for this density.
- Status is shown via a small pill + the accent color, not via a full-row colored background.
- Spacing: compact but not cramped — 8px rhythm inside rows, 24-32px between major sections.

## Components

- **Primary button**: accent fill, dark accent-ink text, pill or 8px radius (softened from the source site's full-pill CTA — appropriate for a smaller UI control), used for "Add task" / primary confirmations only.
- **Checkbox**: custom, accent fill + check icon when checked, border-only when unchecked; 1-click toggle, no confirmation step.
- **Status pill**: small rounded label — To do (neutral/border), In progress (warning), Done (accent), Overdue (danger).
- **Progress bar**: thin, accent fill on `--border` track, per project.
- Focus states: 2px accent outline with offset, visible on every interactive element (buttons, checkboxes, list rows, inputs).

## Motion

- Checking a task: quick checkmark draw + row content gets a subtle strikethrough/fade (150-200ms, ease-out-quart). Reduced-motion: instant state change, no animated strikethrough.
- List reorder/removal: height + opacity transition (200ms), not a layout jump.
- No decorative motion (no parallax, no scroll-triggered reveals) — this is a working tool, opened repeatedly.
