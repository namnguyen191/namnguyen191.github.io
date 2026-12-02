# @meowllow/core

Meowllow's design tokens and global CSS. Colours, typography, spacing and shape are defined once as JSON and built into CSS custom properties, SCSS variables and JavaScript constants. It works with any framework, and `@meowllow/react` builds on it. Every semantic colour pairing meets [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.

The full documentation is in Meowllow's Storybook, under Foundations.

> **Status:** pre-release (`0.0.0`, not published yet). Token names and values may change before `1.0`.

## Install

```sh
pnpm add @meowllow/core
```

## Setup

```ts
import '@meowllow/core/css'; // before all other CSS
```

This sets up everything: the cascade layer order, a reset that strips almost every browser style, the tokens, the fonts (Quicksand and IBM Plex Mono) and the base styles for the page. Meowllow's component libraries only work with it loaded **before all other CSS**. The one thing that may come before it is the layer order of an app with its own layers (below).

Meowllow's CSS is in [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer). This is the current order, lowest first. It may change before `1.0`:

```css
@layer meowllow-reset, meowllow.variables, meowllow.fonts, meowllow.base, meowllow.components;
```

Only the setup declares it. If a component's stylesheet, or your own CSS that uses a Meowllow layer, is read first, `meowllow` ranks below `meowllow-reset`, and the reset strips every Meowllow style.

**Split builds.** Importing the setup first isn't always enough. If your build gives Meowllow's components a chunk of their own, the page can link that chunk ahead of the setup. Then also put the order in your HTML, ahead of any stylesheet:

```html
<head>
  <style>
    @layer meowllow-reset, meowllow.variables, meowllow.fonts, meowllow.base, meowllow.components;
  </style>
</head>
```

**Browsers.** Meowllow supports Chrome 123, Edge 123, Firefox 120, Safari 17.5 (macOS and iOS) and later. Older browsers don't know `light-dark()` and drop the colours entirely. In a Vite app, set the CSS build target to match:

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5', 'ios17.5'] },
});
```

Without it, Vite's default target includes older browsers, so the production build rewrites `light-dark()` and a themed part of a page keeps the page's colours. The build reports nothing and the dev server looks right. If another tool compiles your CSS, give it the same targets.

**Overriding Meowllow.** CSS outside any layer beats all of Meowllow's. To keep an override in a layer, use `meowllow` itself, not one of its sublayers:

```css
@layer meowllow {
  :root {
    --meowllow-shape-radius-md: 0;
  }
}
```

**Adding your own layer** is at your own risk, because it relies on the order above. Declare where it ranks before the setup, keeping `meowllow-reset` in the line. This one lets your styles beat the reset and lose to meowllow:

```css
@layer meowllow-reset, app, meowllow;
```

In a split build, the line in your HTML has to place your layer in the full order:

```css
@layer meowllow-reset, app, meowllow.variables, meowllow.fonts, meowllow.base, meowllow.components;
```

**Loading parts on their own.** `@meowllow/core/css/reset`, `@meowllow/core/css/tokens`, `@meowllow/core/fonts` and `@meowllow/core/css/base` load one part each. They don't declare the layer order, so load them in the order listed here. Component libraries still need the setup.

- The reset removes focus rings, which the base styles give back.
- The base styles need the tokens.
- Without the base styles, set `font-family: var(--meowllow-font-family-sans)` on `<html>`, and
  `var(--meowllow-font-family-mono)` on `<code>`, `<kbd>`, `<samp>` and `<pre>`, yourself.
- Without the reset, give form controls `font-family: inherit`.

## Light and dark themes

A page follows the operating system's theme. `data-meowllow-theme="light"` or `"dark"`, on `<html>` or any element, forces one there. It needs the base styles and, in a production build, the CSS build target in [Setup](#setup).

## Entry points

`<tier>` is `primitive`, `role` or `semantic`.

| Import                              | Gives you                                                         |
| ----------------------------------- | ----------------------------------------------------------------- |
| `@meowllow/core/css`                | The setup                                                         |
| `@meowllow/core/css/tokens`         | Every token as CSS variables                                      |
| `@meowllow/core/css/<tier>/<file>`  | One token file as CSS variables                                   |
| `@meowllow/core/css/reset`          | The reset                                                         |
| `@meowllow/core/css/base`           | The base styles                                                   |
| `@meowllow/core/fonts`              | The `@font-face` declarations for Quicksand and IBM Plex Mono     |
| `@meowllow/core/fonts/*`            | The font files and their licenses (`<font>/OFL.txt`, SIL OFL 1.1) |
| `@meowllow/core/scss`               | Every token as SCSS variables, and the mixins                     |
| `@meowllow/core/scss/<tier>/<file>` | One token file as SCSS variables                                  |
| `@meowllow/core/js/index`           | Every token as a JavaScript constant                              |
| `@meowllow/core/js/<tier>/<file>`   | One token file as constants                                       |
| `@meowllow/core/js/raw`             | Resolved values, one object per theme                             |
| `@meowllow/core`                    | `getPaletteInfo()`                                                |

## Using tokens

A token has the same name in every output:

| Token       | CSS                    | SCSS         | JS         |
| ----------- | ---------------------- | ------------ | ---------- |
| `text.body` | `--meowllow-text-body` | `$text-body` | `TextBody` |

CSS variables, SCSS variables and JavaScript constants only work on a page that loads the variables: `@meowllow/core/css`, or `@meowllow/core/css/tokens`.

### CSS

```css
.button {
  color: var(--meowllow-text-on-primary);
  background: var(--meowllow-fill-primary);
}
```

A single token file only works when the files it references are loaded too: `semantic/text.css` points at `role/color.css`, which points at `primitive/palette.css`. Single files also don't set `color-scheme`, which the themes need. Use `@meowllow/core/css/tokens` unless you know which files you need.

### SCSS

```scss
@use '@meowllow/core/scss' as meowllow;

.button {
  color: meowllow.$text-on-primary;
  background: meowllow.$fill-primary;
  @include meowllow.text-style('label-md');
}
```

Each SCSS variable compiles to its CSS custom property (`var(--meowllow-text-body)`), so it follows the theme, and Sass colour functions such as `darken()` or `rgba($color, 0.5)` can't work on it.

A single file, such as `@use '@meowllow/core/scss/semantic/text'`, holds variables only. The mixins come from `@meowllow/core/scss`.

### JavaScript / TypeScript

```ts
import { TextBody, FillPrimary } from '@meowllow/core/js/index';
// or one file at a time:
import { TextBody } from '@meowllow/core/js/semantic/text';
```

Each constant holds its CSS custom property: `TextBody` is `'var(--meowllow-text-body)'`, so inline and CSS-in-JS styles follow the theme without re-rendering.

`getPaletteInfo()` lists the primitive palette, for example to draw swatches. Each colour name holds its `{ cssVar, hex }`, or, for a colour with steps, `[step, { cssVar, hex }]` pairs from the lowest step to the highest.

```ts
import { getPaletteInfo } from '@meowllow/core';

const { White, Purple } = getPaletteInfo();
```

### Raw values (no CSS)

For places that can't use CSS variables (canvas charts, React Native, HTML email, design tools), `@meowllow/core/js/raw` exports resolved values, one object per theme. Colours are in hex, and the app picks the theme:

```ts
import { light, dark } from '@meowllow/core/js/raw';

const tokens = isDark ? dark : light;
context.fillStyle = tokens.TextBody; // '#3b4655' in light, '#d9dee7' in dark
```

On the web, to read the value the page is showing now, use `getComputedStyle(element).getPropertyValue('--meowllow-text-body')` instead, and read it again when the theme changes.
