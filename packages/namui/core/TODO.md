# @namui/core — TODO

Remaining work on the core package (tokens and framework-agnostic styles), roughly in priority order.
Tokens live in `tokens/**/*.json` (source of truth) and are built by Style Dictionary
(`pnpm run tokens`) into `src/generated/`.

## 0. Housekeeping

- [ ] Create the free npm organization `namui` on npmjs.com before the first publish.
- [ ] Delete `.npmignore`: `"files": ["dist"]` in `package.json` already controls what gets published.
- [ ] Add a changeset for the first release (`pnpm changeset`).
- [ ] When a second package is added, set `"fixed": [["@namui/*"]]` in `.changeset/config.json` so versions move in lockstep.

## 3. Semantic tokens (`tokens/semantic/*.json`)

- [ ] Remaining gaps, each added with its pairings when a component needs it: `text.link-visited`, `text.inverse`, icons on fills (`icon.on-*`), `icon.inverse`, `surface.inverse`, `surface.overlay` / `scrim`, the tertiary button's colour.

## 5. Typography (`tokens/primitive/font-size.json`, `tokens/primitive/line-height.json`, `tokens/semantic/typography.json`)

- [ ] When a new control (Input, Select, …) is built, give it a browser test that its rendered height equals its `min-height` and is on the 4px grid, like the Button's. This covers whether its label fits `control.height`; there is no build-time check.
- [ ] Optionally output the styles as DTCG composite `typography` tokens (needs a custom Style Dictionary format).
- [ ] Semantic layout-spacing tokens: card padding, gap between sections, page gutter, gap between a label and its field. A sample page had to use spacing primitives for these.
- [ ] Judge the dark selected row (`surface.card-row-selected`, vivid purple) against the light one (pale lilac) in the palette review.
- [ ] Add a text-style size for small headings (17.6px semibold) if a component needs one; today only `title-sm` (23.6px) and below-body sizes exist.
- [ ] Either add real responsive/fluid sizes (`clamp()`, per-breakpoint values) or drop the "responsive" idea.

## 6. Missing token categories

- [ ] Elevation / shadows
- [ ] Motion: durations and easing curves
- [ ] Z-index layers
- [ ] Breakpoints
- [ ] Opacity
- [ ] Sizing: primitives (`tokens/primitive/size.json`) and `control.height` are done; icon sizes are added with the first component that has an icon

## 7. Sass helpers (`src/scss/`)

_Rule: a helper starts inside the component package that first needs it and is promoted here when a second component or framework needs it (core exports are public API). Exception: a helper several components are certain to need, like the focus ring and the transparent border, starts here._

- [ ] `breakpoint()` media-query mixin (built on the breakpoint tokens)
- [ ] `type-style()` mixin (built on the composite text styles)
- [ ] `visually-hidden` mixin
- [ ] `theme()` mixin that emits the CSS custom properties, for apps that want to scope a theme to a subtree

## 8. Base CSS and other exports

- [ ] Export the raw DTCG JSON (`@namui/core/tokens.json`) for tooling (Figma, docs, linters).
