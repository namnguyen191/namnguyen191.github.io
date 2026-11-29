# @namui/core

Design tokens for the namui design system: colours and typography, defined once as JSON and built into CSS custom properties, SCSS variables and JS/TS constants. Framework-agnostic; the React and Angular packages build on it.

> **Status:** pre-release (`0.0.0`, not published yet). The colour palette is being rebuilt to meet the accessibility standard below. Token names and values may change before `1.0`.

## Accessibility standard

**Every semantic colour pairing in namui meets [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.**

| Pairing                                                                                                      | Minimum contrast | WCAG criterion |
| ------------------------------------------------------------------------------------------------------------ | ---------------- | -------------- |
| Normal text on its background                                                                                | 4.5:1            | 1.4.3          |
| Large text (≥ 24px, or ≥ 18.66px bold)                                                                       | 3:1              | 1.4.3          |
| UI that identifies a control or its state (input borders without a fill, meaningful icons, focus indicators) | 3:1              | 1.4.11         |

- **Body text aims higher:** 7:1 (AAA), since a dark neutral reaches it easily.
- **Exempt:** decorative colours, logos and disabled controls. Disabled states must still look less prominent than enabled ones.
- **No rounding up:** 4.49:1 fails.
- **Scope:** this standard covers the colour tokens. Other accessibility work (keyboard support, screen-reader semantics, focus management) belongs to the component packages.

Colour ramps are designed in OKLCH and every pairing is checked with the WCAG 2.2 contrast ratio.

> Every pairing the semantic tokens declare passes in both themes; the token build checks them and fails if one doesn't.

## Install

```sh
pnpm add @namui/core
```

Inside this monorepo, use the workspace version instead:

```json
{ "dependencies": { "@namui/core": "workspace:*" } }
```

## Usage

### Setup

```ts
import '@namui/core/css'; // before all other CSS
```

This sets up everything: the cascade layer order, the [reset](#reset), the tokens, the [fonts](#fonts) and the [base styles](#base-styles). namui's component libraries only work with it loaded **before all other CSS**. The one thing that may come before it is the layer order of an app with its own layers (below).

namui's CSS is in [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer). This is the current order, lowest first. It may change before `1.0`:

```css
@layer namui-reset, namui.variables, namui.fonts, namui.base, namui.components;
```

Only the setup declares it. If a component's stylesheet, or your own CSS that uses a namui layer, is read first, `namui` ranks below `namui-reset`, and the reset strips every namui style.

**Split builds.** Importing the setup first isn't always enough. If your build gives namui's components a chunk of their own, the page can link that chunk ahead of the setup. Then also put the order in your HTML, ahead of any stylesheet:

```html
<head>
  <style>
    @layer namui-reset, namui.variables, namui.fonts, namui.base, namui.components;
  </style>
</head>
```

**Browsers.** namui supports Chrome 123, Edge 123, Firefox 120, Safari 17.5 (macOS and iOS) and later. Older browsers don't know `light-dark()` and drop the colours entirely. In a Vite app, set the CSS build target to match:

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5', 'ios17.5'] },
});
```

Without it, Vite's default target includes older browsers, so the production build rewrites `light-dark()` and a themed part of a page keeps the page's colours. The build reports nothing and the dev server looks right. If another tool compiles your CSS, give it the same targets.

**Overriding namui.** CSS outside any layer beats all of namui's. To keep an override in a layer, use `namui` itself, not one of its sublayers:

```css
@layer namui {
  :root {
    --namui-shape-radius-md: 0;
  }
}
```

**Adding your own layer** is at your own risk, because it relies on the order above. Declare where it ranks before the setup, keeping `namui-reset` in the line. This one lets your styles beat the reset and lose to namui:

```css
@layer namui-reset, app, namui;
```

In a split build, the line in your HTML has to place your layer in the full order:

```css
@layer namui-reset, app, namui.variables, namui.fonts, namui.base, namui.components;
```

**Single parts.** `@namui/core/css/reset`, `@namui/core/css/tokens`, `@namui/core/fonts` and `@namui/core/css/base` load one part each. They don't declare the layer order, so the order they load in decides it: keep the one in this list. Component libraries still need the setup.

### CSS custom properties

```css
@import '@namui/core/css';

.button {
  color: var(--namui-text-on-primary);
  background: var(--namui-fill-primary);
}
```

Every token becomes a variable on `:root`, prefixed with `--namui-`, in the `namui.variables` layer. Colours are written as `oklch()` (for example `--namui-palette-purple-300: oklch(0.8400 0.0856 306.90)`); semantic and role tokens point at them with `var()`.

`@namui/core/css/tokens` loads the variables without the rest of the setup. Per-file entry points exist too (`@namui/core/css/semantic/text`, `@namui/core/css/primitive/palette`, …). A single file only works when the files it references are also loaded: `semantic/text.css` contains `var(--namui-color-neutral-600)`, which is defined in `role/color.css`, which in turn points at `primitive/palette.css`. Use `@namui/core/css/tokens` unless you know exactly which files you need; it also sets `color-scheme`, which the themes need (below) and single files don't set.

### Light and dark themes

Every semantic colour carries both themes: `--namui-text-body: light-dark(var(--namui-color-neutral-800), var(--namui-color-neutral-200))`. The browser picks one by the [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme) of the element using it.

- **Default: follow the OS.** The tokens set `:root { color-scheme: light dark; }`.
- **Force a theme:** put `data-namui-theme="light"` or `"dark"` on `<html>`.
- **Theme part of a page:** put the attribute on any element, for example a dark card inside a light page. The element gets that theme's text colour and page background, and what is inside follows. Components keep their own colours, in that theme.

```html
<aside data-namui-theme="dark">…</aside>
```

The attribute needs the [base styles](#base-styles). Setting only `color-scheme` on an element isn't enough: the text inside keeps the colour it inherits from the page.

A production build also needs the CSS build target in [Setup](#setup).

Choosing a theme (a toggle, remembering the choice, a provider) belongs to the component libraries or the app.

### SCSS variables

```scss
@use '@namui/core/scss' as namui;

.button {
  color: namui.$text-on-primary;
  background: namui.$fill-primary;
  @include namui.text-style('label-md');
}
```

Each SCSS variable is its CSS custom property: `namui.$text-body` compiles to `var(--namui-text-body)`. So SCSS styles follow the theme like CSS does, and the page must load the variables (`@namui/core/css`, or `@namui/core/css/tokens`). Sass colour functions (`darken()`, `mix()`, `rgba($color, 0.5)`) can't work on a `var()`; colours come from the tokens.

Per-file partials are available as `@namui/core/scss/<tier>/<file>` (for example `@use '@namui/core/scss/semantic/text'`). Each partial compiles on its own.

Hand-written helpers come from the same entry (`namui.focus-ring`, `namui.transparent-border`, `namui.tracked-label`, `namui.text-style`) and are not in the per-file partials. Each helper is one file in `src/scss/` (`_focus-ring.scss`), forwarded from `src/scss/_index.scss`. A helper that several components are certain to need starts here; any other starts in the component package that first needs it, and moves here when a second component or framework does.

### JavaScript / TypeScript

```ts
import { TextBody, FillPrimary } from '@namui/core/js/index';
// or one file at a time:
import { TextBody } from '@namui/core/js/semantic/text';
```

Each token is a PascalCase constant holding its CSS custom property: `TextBody` is `'var(--namui-text-body)'`. CSS-in-JS styles and inline styles follow the theme without re-rendering; the page must load the variables, as for SCSS.

### Raw values (no CSS)

For places that can't use CSS variables (canvas charts, React Native, HTML email, design tools), `@namui/core/js/raw` exports resolved values, one object per theme. Colours are hex, since these consumers often can't read `oklch()`.

```ts
import { light, dark } from '@namui/core/js/raw';

const tokens = isDark ? dark : light;
context.fillStyle = tokens.TextBody; // '#3b4655' in light, '#d9dee7' in dark
```

The app decides which object to use. On the web, to read the value the page is currently showing, use `getComputedStyle(element).getPropertyValue('--namui-text-body')` instead, and read it again when the theme changes.

### Fonts

namui is designed around [Quicksand](https://fonts.google.com/specimen/Quicksand), a variable font (weights 300–700). Core ships the font, and the setup declares it with `@font-face` (family `Quicksand`, `font-display: swap`). `@namui/core/fonts` loads that declaration on its own.

The setup sets the family on `<html>` (in the [base styles](#base-styles)), and the reset lets form controls such as `<button>` inherit it. Text styles don't set it. If you load parts on their own: without the base styles, set `font-family: var(--namui-font-family-sans)` on `<html>` yourself; without the reset, give form controls `font-family: inherit`.

To host Quicksand your own way (your own CDN, your own `font-display`), declare your own `@font-face` for `Quicksand` outside any layer; it replaces namui's.

To preload the file, reference it through the package: `@namui/core/fonts/quicksand/Quicksand-VariableFont_wght.woff2` (how that becomes a URL depends on your bundler).

The file is the original font in a WOFF2 container: same glyphs and metadata, not subset. Its license (SIL OFL 1.1) sits next to it, at `@namui/core/fonts/quicksand/OFL.txt`.

### Reset

A copy of [The New CSS Reset](https://github.com/elad2412/the-new-css-reset), in the `namui-reset` layer. It is part of the setup, and `@namui/core/css/reset` loads it on its own. It strips almost every browser style, so until something styles them again:

- headings, links and lists look like plain text;
- text inputs and checkboxes are invisible;
- focused elements have no focus ring (the [base styles](#base-styles) give it back).

### Base styles

A few rules for the whole page, in the `namui.base` layer. They are part of the setup, and `@namui/core/css/base` loads them on their own, which needs the tokens.

- `<html>` gets namui's font, text colour and page background.
- [`data-namui-theme`](#light-and-dark-themes) themes the element it is on.
- Whatever shows keyboard focus (`:focus-visible`) gets namui's focus ring.

Like the rest of namui, they beat styles in a layer of yours that ranks below namui. To change them, use unlayered CSS or `@layer namui` (see [Setup](#setup)).

## How the tokens are organised

Tokens are split into three tiers. Each tier points only at the tier below it.

| Tier      | Source file(s)            | Example                                      | Purpose                                               |
| --------- | ------------------------- | -------------------------------------------- | ----------------------------------------------------- |
| Primitive | `tokens/primitive/*.json` | `palette.purple.600`, `font-size.md`         | Raw values: every colour and size the system has      |
| Role      | `tokens/role/color.json`  | `color.primary.600`, `color.error.100`       | Gives each palette a job (primary, neutral, error, …) |
| Semantic  | `tokens/semantic/*.json`  | `text.body`, `surface.error`, `border.focus` | What components use: a value for a specific purpose   |

**Components should use semantic tokens.** Rebranding then means changing role mappings, and theming means changing semantic mappings, without touching component code. The one exception is spacing that only a single component uses, which may read a spacing primitive directly (`spacing.16`). A spacing becomes a semantic token when a second component or framework has to match it, as the padding of controls (Button, Input and Select) does.

Names across outputs:

| Token (JSON path) | CSS                 | SCSS         | JS         |
| ----------------- | ------------------- | ------------ | ---------- |
| `text.body`       | `--namui-text-body` | `$text-body` | `TextBody` |

## Semantic token names

Every semantic token is named `category.meaning.state`, and each output joins the parts: `fill.primary.hover` is `--namui-fill-primary-hover` in CSS. The resting state has no suffix (`fill.primary`). The full list, with light and dark values and where each token is used, is in `tokens/semantic/*.json`.

**Categories: where the colour goes**

| Category  | Used for                                                                         | Contrast                                                        |
| --------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `surface` | Passive backgrounds: the page, cards, rows, banners                              | None of its own; foregrounds are checked against it             |
| `fill`    | A control's background: buttons, inputs                                          | None of its own; its `on-*` label is checked against it         |
| `text`    | Text                                                                             | 4.5:1                                                           |
| `icon`    | Icons                                                                            | 3:1                                                             |
| `border`  | Edges and lines: control borders, dividers, the focus ring, selection indicators | 3:1 when it identifies a control or state; none when decorative |

**Words that look similar but mean different things**

| Word                                     | Means                                                                                                      | Contrast                       | Examples                                                       |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------- |
| `primary` / `secondary` / `tertiary`     | Button emphasis only: filled lilac, brand outline, text-only. Never a text level or a second brand colour. | Per token                      | `fill.primary`, `text.on-secondary`, `border.secondary.subtle` |
| `heading` / `body` / `muted`             | Text emphasis, strongest to weakest.                                                                       | All meet 4.5:1                 | `text.heading`, `text.body`, `text.muted`                      |
| `muted`                                  | Lower emphasis but still read: helper text, captions, metadata, supporting icons.                          | Meets its category's threshold | `text.muted`, `icon.muted`                                     |
| `subtle`                                 | Decorative: carries no information on its own (dividers, card and banner edges).                           | None                           | `border.subtle`, `border.error.subtle`                         |
| `disabled`                               | Part of a disabled control. Always less prominent than the enabled version.                                | Exempt (WCAG)                  | `text.disabled`, `fill.disabled`, `border.disabled`            |
| `on-*`                                   | Content placed on that fill, and only there.                                                               | Checked against that fill      | `text.on-primary` on `fill.primary`                            |
| `error` / `warning` / `success` / `info` | A status. Always shown with an icon and a text label, never by colour alone.                               | Per token                      | `text.error`, `surface.error`, `fill.error`                    |
| `hover` / `pressed` / `selected`         | Interaction states. The resting state has no suffix.                                                       | Per token                      | `fill.primary.hover`, `surface.card.row-selected`              |
| `page` / `card`                          | The container a row sits in. Needed because the dark theme uses different steps in each.                   | n/a                            | `surface.page.row-hover`, `surface.card.row-hover`             |

Rules that follow from these words:

- **Pick a foreground by what it sits on.** Neutral surfaces and a status's own banner take `text.error`; the solid error button takes `text.on-error`.
- **`subtle` and `disabled` are the only exemptions.** A text, icon or border token without either word in its name has a contrast requirement, and the token build fails if it doesn't declare one (or if a `subtle` or `disabled` token does).

**Light and dark in one file.** `$value` holds the light theme. The dark value and the contrast pairings sit in the token's `$extensions`, under `namui`:

```json
"body": {
  "$value": "{color.neutral.800}",
  "$description": "Body text, the default for content.",
  "$extensions": {
    "namui": {
      "dark": "{color.neutral.200}",
      "contrast": { "min": 4.5, "on": ["surface.page", "surface.card"] }
    }
  }
}
```

`contrast.on` lists every background the token can sit on, by token name; the token build checks each one in both themes. Semantic tokens reference only the role tier (`color.*`).

## Spacing, sizing, radius and line tokens

Spacing, sizing and radius are separate scales. A padding or a gap is spacing; a control's height is sizing; how round a corner is, is radius. Each is a multiple of `0.25rem` (4px at the default root size), thinned so every step is clearly different from its neighbours. Lines (borders, the focus ring) are a fourth, smaller set in `px`.

| Primitive   | Values (px at the default root size)  | Used for                                                              |
| ----------- | ------------------------------------- | --------------------------------------------------------------------- |
| `spacing.*` | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 | The gap between and around things: padding, margin, gap               |
| `size.*`    | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64  | How big an element's own box is: control heights, icons, thin things  |
| `radius.*`  | 4, 8, 12, 16, 24, `full`              | How round a corner is                                                 |
| `stroke.*`  | 1, 2 (in px)                          | How thick a drawn line is, and the gap between a ring and its element |

A primitive is named by its px value and stored in rem, so `spacing.16` is `1rem`. It is exact at the default root size and grows with the user's default font size. The one exception is `radius.full`, a keyword for as round as possible: `9999px`, so every element clamps to a pill or circle. A corner can't be rounder than half the element's shorter side, so steps above that stop being steps for small elements.

`stroke.*` is stored in `px`, not rem. A line doesn't have to stay proportional to the text, and browsers snap fractional widths to whole device pixels, so a rem width wouldn't even draw consistently. A value stays in rem when it has to keep its proportion to the text next to it (padding, radius, height).

**Shared tokens are named by job.** `control` is for buttons, inputs, selects and other controls that sit side by side and have to line up. Names are `control.<property>.<size>`, with CSS's logical axes (`block` is vertical and `inline` is horizontal in left-to-right text), so they still make sense in other writing directions:

| Token                      | sm  | md  | lg  |
| -------------------------- | --- | --- | --- |
| `control.padding-block.*`  | 4   | 8   | 12  |
| `control.padding-inline.*` | 12  | 16  | 24  |
| `control.height.*`         | 32  | 40  | 48  |

`control.height` is the spec: use it for `min-height`, and keep the content small enough that it is what decides the height: the label's `line-height × font size + 2 × padding-block + 2 × border width` must not exceed it. Then every control is exactly 32, 40 or 48 and on the grid, whatever the text. When the content doesn't fit, the control quietly ends up a fraction of a pixel taller and nothing looks wrong, so each control has a browser test that its rendered height equals its `min-height` and is a multiple of 4. Today `lg` has no room to spare (22 + 24 + 2 = 48): a 2px border or a bigger font size there breaks the fit, and the test says so. Unusual content, such as a tall icon, still makes a control grow past the floor.

**Corners are shared by every component, not only controls.** A radius mismatch between a Button and an Input only looks inconsistent (a height or padding mismatch breaks alignment), but a product reads as one family when its corners match, and one edit can soften or sharpen all of it. Pick the step by the size of the element:

| Token            | sm  | md  | lg  |
| ---------------- | --- | --- | --- |
| `shape.radius.*` | 8   | 12  | 16  |

Unlike `control`, a size word here means one value everywhere: a card that wants a rounder corner picks a larger step.

**Lines are shared by every component.** The width of a border and the focus ring are one value each, so there are no size words:

| Token                | Value (px) |
| -------------------- | ---------- |
| `shape.border-width` | 1          |
| `focus.ring.width`   | 2          |
| `focus.ring.offset`  | 2          |

A border's colour is chosen where it is used (`border.control`, `border.subtle`, …), and its width stays a bare number so other values can be calculated from it. The focus ring is the opposite: everything about it is shared, so a component takes it whole with `@include namui.focus-ring;` inside its `:focus-visible` rule, which sets the width, style, colour (`border.focus`) and offset together. Width plus offset is 4px, the room a ring needs around its element.

A component with a filled background and no visible edge (a Button, a Badge) takes `@include namui.transparent-border;`: an invisible border of `shape.border-width`. In forced-colors mode (Windows High Contrast) backgrounds are removed and the border is what keeps the component visible, and the component keeps its size if a variant later gets a visible edge.

**When to add a semantic spacing or sizing token.** A spacing that only one component uses reads a spacing primitive directly (`spacing.16`). It becomes a semantic token when a second component or framework has to match it. A few very common shared tokens, like `control`, are added ahead of that when real values give evidence for them, and the component that owns those values reads them so there is one source of truth.

## Typography tokens

Typography primitives are named by word, not by value like spacing: their values are ratios and decimals, and only semantic tokens read them.

| Primitive          | Values                                                                                                                             |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `font-size.*`      | `2xs` 0.725rem (11.6px), `xs` 0.825, `sm` 0.95, `md` 1.1 (the 17.6px base), `lg` 1.475, `xl` 1.95, `2xl` 2.6, `3xl` 3.475 (55.6px) |
| `line-height.*`    | `tight` 1.15, `snug` 1.25, `normal` 1.3, `relaxed` 1.5, `loose` 1.7 (unitless ratios)                                              |
| `font-weight.*`    | `light` 300, `regular` 400, `medium` 500, `semibold` 600, `bold` 700 (the range of Quicksand's weight axis)                        |
| `letter-spacing.*` | `tight` -0.025em, `normal` 0, `wide` 0.05em, `extra-wide` 0.1em                                                                    |

Font sizes use half steps (×1.155) up to the base and full steps (×4/3) above it, rounded to 0.025rem, so UI text gets finer steps. `2xs` is for captions and fine print only.

A **text style** fixes the size, line height, weight and letter-spacing of one job, so a component can't mix them wrongly (55.6px with body's 1.5 line height would double the gap between lines). Styles are named by role and size, not by where they are used or by HTML heading level: a card title can be an `h2` and still use `title-sm`.

| Style                            | Size           | Line height | Weight   | Letter-spacing | For                                     |
| -------------------------------- | -------------- | ----------- | -------- | -------------- | --------------------------------------- |
| `display`                        | `3xl`          | `snug`      | bold     | `tight`        | Hero text                               |
| `title-lg`                       | `2xl`          | `normal`    | semibold | `tight`        | Page title                              |
| `title-md`                       | `xl`           | `normal`    | semibold | `normal`       | Section title                           |
| `title-sm`                       | `lg`           | `normal`    | semibold | `normal`       | Card, dialog and panel title            |
| `body-md`                        | `md`           | `relaxed`   | regular  | `normal`       | Reading text                            |
| `body-sm`                        | `sm`           | `relaxed`   | regular  | `normal`       | Dense reading text                      |
| `label-lg` `label-md` `label-sm` | `md` `sm` `xs` | `snug`      | semibold | `normal`       | Label of a large, medium, small control |
| `caption`                        | `xs`           | `relaxed`   | regular  | `normal`       | Helper text and metadata                |
| `overline`                       | `2xs`          | `normal`    | bold     | `extra-wide`   | Short all-caps tag, uppercase           |

Apply one with `@include namui.text-style('title-lg');`. It sets the size, line height, weight and letter-spacing (and `text-transform` for `overline`), not the font family (see Fonts). An unknown name fails the build. The values are tokens too (`--namui-text-style-title-lg-font-size`).

- **Line height** falls as size grows, because the extra space is `(ratio − 1) × size`. Text that can wrap never goes below about 1.2: stacked Vietnamese accents (Ế) touch the descenders of the line above at about 1.14 to 1.18, so `tight` is for single-line text only. WCAG 1.4.8 (AAA) asks for 1.5 in paragraphs.
- **Labels** use `snug` (1.25, Quicksand's own line height, so no glyph is cut off) so that `control.height` decides a control's height. The label must fit: `line-height × font size + 2 × padding-block + 2 × border ≤ height`. `label-lg` has no room to spare.
- **Weight** changes width (about 1.6% per 100), so don't change a label's weight between states: its neighbours would shift. `light` is for large text only; the contrast check doesn't measure weight.
- **Letter-spacing** is in `em`, so it scales with the size. It is negative for large text and positive for small and all-caps text. Browsers turn optional ligatures off when it isn't 0. CSS also adds it after the last letter, which puts a label off-centre by half the spacing: put `@include namui.tracked-label($tracking);` on the element that wraps only the text (not on a container, which it would move). In a shrink-to-fit container, add `white-space: nowrap` too, or the last word wraps early.

## Adding or changing a token

1. Edit the JSON in `tokens/`. Files use the [Design Tokens (DTCG)](https://www.designtokens.org/) format: `$value` holds the value, `$type` the kind of token, and `{color.neutral.800}` references another token.
2. Rebuild the generated files:

   ```sh
   pnpm turbo run tokens --filter=@namui/core
   ```

   This runs [Style Dictionary](https://styledictionary.com/) (configured in `style-dictionary.config.ts`) and writes CSS, SCSS and JS into `src/generated/`. Never edit `src/generated/` by hand; it is overwritten on every build.

3. The build in step 2 also checks the semantic colour tokens and fails on any problem. It checks each semantic token's shape (a dark value, role-tier references, the naming rule for `subtle` and `disabled`) and every contrast pairing it declares, in both themes. A new text, icon or border token lists the backgrounds it sits on in `$extensions` (see [Semantic token names](#semantic-token-names)).

A new JSON file in `tokens/` automatically becomes its own output file in every format and is added to the index files.

## Development

From the repository root:

```sh
pnpm install
pnpm turbo run build test lint --filter=@namui/core
```

Turbo runs the `tokens` task before `build`, `test` and `lint`. Running `pnpm build` inside the package only works once `src/generated/` exists.
