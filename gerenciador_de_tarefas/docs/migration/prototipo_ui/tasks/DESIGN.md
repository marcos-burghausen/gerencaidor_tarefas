---
name: Task History Hub
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#20201f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c2c6d6'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8c909f'
  outline-variant: '#424754'
  surface-tint: '#adc6ff'
  primary: '#adc6ff'
  on-primary: '#002e6a'
  primary-container: '#4d8eff'
  on-primary-container: '#00285d'
  inverse-primary: '#005ac2'
  secondary: '#d0bcff'
  on-secondary: '#3c0091'
  secondary-container: '#571bc1'
  on-secondary-container: '#c4abff'
  tertiary: '#4edea3'
  on-tertiary: '#003824'
  tertiary-container: '#00a572'
  on-tertiary-container: '#00311f'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#e9ddff'
  secondary-fixed-dim: '#d0bcff'
  on-secondary-fixed: '#23005c'
  on-secondary-fixed-variant: '#5516be'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353535'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style
The design system for this application is built upon a **Corporate / Modern** aesthetic, specifically tailored for productivity and analytical focus. It targets professionals and high-output teams who require a "heads-down" environment where the UI recedes to prioritize data and task flow.

The emotional response is one of **focused calm and technical precision**. By utilizing a deep dark theme, we minimize eye strain during long tracking sessions. The style leverages high-quality typography and a disciplined grid to ensure that complex temporal data remains legible and actionable. Minimalist glass effects and subtle tonal layering replace heavy ornamentation, resulting in a tool that feels like a high-performance instrument.

## Colors
The palette is centered on a "Midnight Ink" foundation. We use a dark-mode-first approach where `#1a1a1a` serves as the canvas and `#2a2a2a` defines interactive or contained surfaces. 

**Color Strategy:**
- **Primary (Blue):** Used for primary actions, focus states, and active time-tracking indicators.
- **Secondary (Purple):** Reserved for analytical insights, category tags, and secondary features like history filtering.
- **Semantic Accents:** Success (Green) for completed tasks, Warning (Amber) for "In Progress" or "Paused" states, and Danger (Red) for overdue deadlines or destructive actions.
- **Contrast:** Text maintains high contrast ratios against the dark background, utilizing Zinc-400 for metadata to establish a clear information hierarchy.

## Typography
The design system exclusively utilizes **Inter** to maintain a systematic, utilitarian feel. The type scale is optimized for data density.

- **Weight Usage:** Bold (700) is reserved for display levels. Semi-bold (600) is used for section headers to provide structural anchors. Medium (500) is the standard for interactive components (buttons, tabs).
- **Scale:** On mobile devices, `display` and `headline-lg` should scale down by 20% to prevent excessive line wrapping in task titles.
- **Readability:** Line heights are generous (1.4x to 1.5x) to ensure that dense task lists and time logs remain scannable without visual crowding.

## Layout & Spacing
The spacing logic follows a strict **4px baseline grid**, ensuring mathematical harmony across all components.

- **Layout Model:** A 12-column fluid grid is used for the main dashboard, collapsing to a single column on mobile.
- **Rhythm:** Use `16px (md)` for standard internal padding within cards and `24px (lg)` for vertical separation between logical sections.
- **Density:** For data-heavy views like the "History Log," a compact mode is permitted where vertical spacing is reduced to `8px (sm)`.

## Elevation & Depth
Depth is communicated through **Tonal Layering** supplemented by subtle ambient shadows. Because the background is nearly black, we avoid heavy drop shadows in favor of "Inner Glows" or "Surface Lifting."

- **Level 0 (Base):** `#1a1a1a` – The primary application background.
- **Level 1 (Cards/Items):** `#2a2a2a` – Used for task items and containers. These feature a `1px` stroke of `#3f3f46` to define edges.
- **Level 2 (Modals/Popovers):** Surface color remains `#2a2a2a` but gains a diffused shadow (0px 8px 24px rgba(0,0,0,0.5)) to simulate physical distance from the base.
- **Interactive State:** Hovering over a task card should trigger a subtle shift in the border color to the primary blue or secondary purple, rather than a significant change in elevation.

## Shapes
The shape language is **Soft (Level 1)**, leaning towards a professional, architectural feel. 

- **Containers:** Large elements like cards, modals, and panel containers use an `8px` (rounded-lg) radius to feel modern and approachable.
- **Interactive Elements:** Buttons, input fields, and checkboxes use a tighter `4px` radius. This distinction helps users subconsciously separate "content areas" from "action areas."
- **Badges/Indicators:** Status pills and tags use a "Full" radius (9999px) to distinguish them from functional buttons.

## Components
- **Buttons:** Solid fills for primary actions using `4px` rounding. Ghost variants (border only) are used for secondary history actions. All transitions occur over `200ms` with an `ease-out` curve.
- **Input Fields:** Background set to `#1a1a1a` (inset look) with a `1px` border of `#3f3f46`. On focus, the border transitions to the primary blue with a subtle outer glow.
- **Task Cards:** Utilize `#2a2a2a` backgrounds with `8px` rounding. Status is indicated by a vertical `4px` bar on the left edge (Success, Warning, or Danger).
- **Time Tracker (Custom Component):** A specialized "Active" state for the tracker uses a subtle pulse animation on the Primary Blue and displays a monospaced font variant for the digits to prevent character jumping as time increments.
- **Chips/Tags:** Small, low-contrast pills using `label-sm` typography. Category tags use a low-opacity version of the secondary purple background with high-contrast text.
- **Lists:** Task history logs should use "Zebra" striping on hover rather than permanent alternate row colors to maintain the clean aesthetic.