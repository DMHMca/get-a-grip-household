---
name: material-web-design
description: Material 3 and Google design guidance applied to web apps and PWAs, plus modern web platform best practice and a method for reviewing and reworking an existing app's layout. Use when designing, building, reviewing or redesigning any web app, PWA or phone-first page, choosing components, colours, type, spacing or navigation, or auditing an older app for layout and usability, even if Material is not mentioned.
---

# Material 3 for web apps and PWAs

Material 3 (M3) is Google's design system, and what Android and Pixel users already know. Use it as the default language for phone-first web apps. Where a project has its own design system, that wins; use this to fill the gaps. If the owner has a personal style skill (for example `phone-app-design`), follow it first: personal rules beat these general ones.

## Why Material 3: the point of using it

Use M3 for what it gives the people using the app, and explain choices to owners in these terms:

- **Familiarity.** Android and Pixel users already know how M3 apps behave: where the navigation is, what a filled button means, that a ⋮ menu holds extra actions, that the back gesture closes a sheet. So a new app feels obvious from the first day, with nothing to learn.
- **Consistency.** One set of components, each with one job, means the same kind of choice always looks and works the same. People stop having to work out each screen afresh.
- **Clear priorities.** Levels of emphasis (filled, tonal, outlined, text buttons; surface tones) show at a glance what matters most on a screen, without extra words or decoration.
- **Accessibility built in.** Its colour roles, contrast, type sizes and 48 px touch targets are designed to be readable and easy to hit for everyone, outdoors and in dark mode.
- **Works on every screen size.** Its window size classes say how a phone layout grows to a tablet or laptop, so one app works everywhere without being stretched.
- **Proven, so fewer arguments.** The patterns come from Google's research and wide use. Following them settles many small design decisions quickly and well, leaving effort for what is special about the app.
- **Easier to keep tidy.** Tokens for colour, type, shape and spacing mean a change made once applies everywhere, and new screens match the old ones automatically.

M3 is a foundation, not a straitjacket: an app keeps its own wording, colours, personality and good ideas on top of it.

## 1. Foundations

**Colour roles, not raw colours.** Pick one seed (brand) colour and derive tonal palettes from it. Use roles everywhere in the CSS as tokens:
- `primary` / `on-primary`: the one main action per screen (filled button, active states).
- `primary-container` / `on-primary-container`, `secondary-container`: selected states, tonal buttons, the active pill in a navigation bar.
- `tertiary` (+ container): a contrasting accent for things that must stand apart.
- `surface`, `surface-container-lowest … highest`: backgrounds and layers. Layer with these tones rather than shadows.
- `on-surface`, `on-surface-variant`: text and icons; `outline` and `outline-variant`: borders and dividers.
- `error`: M3's default is red. Change it if the project dislikes red; it must still differ clearly in lightness.
Define every token on `:root`, redefine them for dark mode, and never put a literal colour in a component.

**Type scale.** There are five roles in three sizes: Display, Headline, Title, Body and Label, each Large, Medium or Small. Phone screens mostly need Headline Small (screen titles), Title Medium/Large (card and section titles), Body Large/Medium (text) and Label Large/Medium (buttons, chips, navigation). Use one or two families at most. Use sentence case everywhere, never Title Case or ALL CAPS for buttons. Small all-caps labels are acceptable only as section labels, with a little letter spacing.

**Shape.** The corner scale is 4 px (extra small), 8 (small: chips, text fields), 12 (medium: cards), 16 (large), 28 (extra large: sheets, dialogs), and full (pills: buttons, segmented buttons, navigation indicator). Keep each component on its own step.

**Spacing.** Use a 4 px grid, mostly multiples of 8. Keep side margins of 16 px on phones and 24 px on larger screens. Group related things closely and separate groups with more space: spacing is the main way to show structure.

**Touch targets.** At least 48 × 48 px for anything tappable, even if the visible part is smaller. Leave at least 8 px between adjacent targets.

**Elevation.** Prefer tonal surfaces to shadows. Shadows belong only to things that really float: a floating action button, a menu, a dragged item.

## 2. Components: which one for which job

- **Top app bar:** the screen title at left, a back arrow where there is a way back, and up to three action icons with an overflow ⋮ for the rest. It is 64 px tall on phones.
- **Navigation bar (bottom):** three to five top-level destinations, each an icon with a short label. The active one has a pill-shaped indicator. More than five destinations means a rethink, not a scrolling bar.
- **Navigation rail / drawer:** replace the bottom bar on medium or wide screens (see §4).
- **Buttons, by emphasis:** filled (the one main action), tonal (important secondary), outlined (secondary), text (low emphasis), elevated (rare). Use one filled button per area at most.
- **Floating action button:** the single most common creating action on a screen (e.g. "New category"), at bottom right, clear of the navigation bar.
- **Segmented button:** choosing one (or a few) of two to five related options, shown joined with a tick on the selected one. Never stretch a segmented button wider than its content needs.
- **Chips:** *filter* chips narrow a list; *input* chips show entered values; *assist* chips are small contextual actions; *suggestion* chips offer quick replies. Do not use chips as general buttons.
- **Switch:** an on/off setting that takes effect at once. **Checkbox:** selecting items or options in a list or form. **Radio:** one of several in a form.
- **Lists:** one, two or three-line items with an optional leading icon or avatar and a trailing action or meta text. Dividers only where needed. Do not box every row.
- **Cards:** only for a self-contained item that has its own actions or must stand apart. A list of similar items is a list, not a stack of cards.
- **Text fields:** outlined or filled, with a label (not just a placeholder), supporting text below, and the error shown in supporting text.
- **Dialogs:** a short decision or confirmation, with at most two actions. For long editing on a phone use a **full-screen dialog** (close × at left, Save at right).
- **Bottom sheets:** supplementary content or a short list of choices; dragging down or the back gesture dismisses them.
- **Menus:** overflow and secondary actions. **Snackbars:** brief confirmation, optionally with Undo, never for errors that need action.
- **Progress indicators:** linear or circular; show real progress where known.

## 3. Layout and flow

- **One job per screen,** and the most frequent tasks nearest the top. Rare settings go lower, behind a divider or an overflow menu. Never hide everyday features behind toggles.
- **Order follows the work.** The controls appear in the order a person decides things.
- **Consistency:** the same kind of choice always uses the same component, and the same kind of item is edited on the same layout.
- **Progressive disclosure:** show what is needed now, reveal advanced options on request, but never bury something people use daily.
- **Empty states** say what will appear and how to add the first item.
- **Feedback:** every action has a visible result (state change, snackbar). Destructive actions ask to confirm or offer Undo.
- **Back behaves predictably:** the Android back gesture closes the top sheet, dialog or menu first, then goes back a screen.
- **Writing:** short, plain and specific. Name things the way users do. Buttons say exactly what happens ("Save", "Turn lines into subtasks").

## 4. Adaptive layout (window size classes)

- **Compact** (under 600 px wide; phones): one column, navigation bar at the bottom, full-screen dialogs for editing.
- **Medium** (600–839 px; small tablets, foldables): navigation rail at the side, one or two panes.
- **Expanded** (840 px and over; tablets, laptops): navigation rail or drawer, two panes (e.g. list and detail side by side), content width capped for readable text (about 65 characters).
Design compact first, then let the layout grow. Never stretch phone controls across a laptop screen.

## 5. Accessibility

- Text contrast at least 4.5:1 (3:1 for large text and for icons and component boundaries). Check both light and dark themes.
- Never rely on colour alone: pair it with an icon, label or shape, and make colours that must be told apart differ in lightness.
- Every control has an accessible name. Icon-only buttons need a label. Use real `<button>`, `<a>`, `<input>` and `<label>` elements.
- Visible focus for keyboards. Respect `prefers-reduced-motion`. Text must still work at 200% zoom.

## 6. Motion

Motion should explain change: things enter where they came from and leave the way they went. Keep it short (about 150–300 ms) with standard easing. Avoid decorative animation. The View Transitions API gives smooth screen changes on the web.

## 7. Web platform best practice (Google's Modern Web Guidance)

- Declare `color-scheme: light dark` (and the matching `<meta name="color-scheme">`), and use `light-dark()` or token redefinition so form controls, scrollbars and date pickers follow the theme.
- Use the native `<dialog>` element and the Popover API for overlays. They handle focus, Escape and the back gesture better than hand-made overlays.
- Respect safe areas on phones (`env(safe-area-inset-*)`, `viewport-fit=cover`).
- Installable PWA: a manifest with name, icons (including maskable), theme and background colours, and a service worker for offline use. Version the cache, and tell the user when an update is ready rather than swapping silently.
- Use modern JavaScript where it reads better (`structuredClone`, `toSorted`, `findLast`). Prefer CSS features to scripts: container queries, `:has()`, `clamp()`, logical properties.
- Performance: small pages, no unneeded libraries, lazy-loaded images, fast first paint.
- Google publishes these checks as the `modern-web-guidance` package and skill (`npx modern-web-guidance`). It can scan a project for outdated patterns; run it with telemetry off (`DISABLE_TELEMETRY=1`).

## 8. Reworking an existing app's design (method)

1. **Inventory first.** List every screen, every button and every feature from the code, so nothing is lost or renamed in the redesign. Keep the app's wording unless asked to change it.
2. **Screenshot every screen** at phone size, plus the busiest real case (many items, long names).
3. **Audit** each screen against this skill: inconsistent controls, stretched or oversized buttons, buried everyday features, missing feedback, contrast, touch targets, back behaviour. Also run the modern-web-guidance scan.
4. **Prioritise:** foundations first (tokens, type, one control vocabulary, navigation), then the most-used screens.
5. **Mock up every main screen,** numbered, and review them with the owner one screen at a time, with a place to comment under each.
6. **Build in stages,** each tested in a scripted browser and released separately; never release a stage that takes away something that works.
7. **Afterwards,** update help pages, tutorials and project notes to match.
