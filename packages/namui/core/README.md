# @namui/core

NAMUI's design tokens and global CSS. Colours, typography, spacing and shape are defined once as JSON and built into CSS custom properties, SCSS variables and JavaScript constants. It works with any framework, and `@namui/react` builds on it. Every semantic colour pairing meets [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.

The full documentation is in NAMUI's Storybook, under Foundations.

> **Status:** pre-release (`0.0.0`, not published yet). Token names and values may change before `1.0`.

## Install

```sh
pnpm add @namui/core
```

## Setup

```ts
import '@namui/core/css'; // before all other CSS
```

This sets up everything: the cascade layer order, a reset that strips almost every browser style, the tokens, the fonts (Quicksand and IBM Plex Mono) and the base styles for the page. NAMUI's component libraries only work with it loaded **before all other CSS**. The one thing that may come before it is the layer order of an app with its own layers (below).

NAMUI's CSS is in [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer). This is the current order, lowest first. It may change before `1.0`:

```css
@layer namui-reset, namui.variables, namui.fonts, namui.base, namui.components;
```

Only the setup declares it. If a component's stylesheet, or your own CSS that uses a NAMUI layer, is read first, `namui` ranks below `namui-reset`, and the reset strips every NAMUI style.

**Split builds.** Importing the setup first isn't always enough. If your build gives NAMUI's components a chunk of their own, the page can link that chunk ahead of the setup. Then also put the order in your HTML, ahead of any stylesheet:

```html
<head>
  <style>
    @layer namui-reset, namui.variables, namui.fonts, namui.base, namui.components;
  </style>
</head>
```

**Browsers.** NAMUI supports Chrome 123, Edge 123, Firefox 120, Safari 17.5 (macOS and iOS) and later. Older browsers don't know `light-dark()` and drop the colours entirely. In a Vite app, set the CSS build target to match:

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5', 'ios17.5'] },
});
```

Without it, Vite's default target includes older browsers, so the production build rewrites `light-dark()` and a themed part of a page keeps the page's colours. The build reports nothing and the dev server looks right. If another tool compiles your CSS, give it the same targets.

**Overriding NAMUI.** CSS outside any layer beats all of NAMUI's. To keep an override in a layer, use `namui` itself, not one of its sublayers:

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

**Loading parts on their own.** `@namui/core/css/reset`, `@namui/core/css/tokens`, `@namui/core/fonts` and `@namui/core/css/base` load one part each. They don't declare the layer order, so load them in the order listed here. Component libraries still need the setup.

- The reset removes focus rings, which the base styles give back.
- The base styles need the tokens.
- Without the base styles, set `font-family: var(--namui-font-family-sans)` on `<html>`, and
  `var(--namui-font-family-mono)` on `<code>`, `<kbd>`, `<samp>` and `<pre>`, yourself.
- Without the reset, give form controls `font-family: inherit`.

## Light and dark themes

A page follows the operating system's theme. `data-namui-theme="light"` or `"dark"`, on `<html>` or any element, forces one there. It needs the base styles and, in a production build, the CSS build target in [Setup](#setup).

## Entry points

`<tier>` is `primitive`, `role` or `semantic`.

| Import                           | Gives you                                                         |
| -------------------------------- | ----------------------------------------------------------------- |
| `@namui/core/css`                | The setup                                                         |
| `@namui/core/css/tokens`         | Every token as CSS variables                                      |
| `@namui/core/css/<tier>/<file>`  | One token file as CSS variables                                   |
| `@namui/core/css/reset`          | The reset                                                         |
| `@namui/core/css/base`           | The base styles                                                   |
| `@namui/core/fonts`              | The `@font-face` declarations for Quicksand and IBM Plex Mono     |
| `@namui/core/fonts/*`            | The font files and their licenses (`<font>/OFL.txt`, SIL OFL 1.1) |
| `@namui/core/scss`               | Every token as SCSS variables, and the mixins                     |
| `@namui/core/scss/<tier>/<file>` | One token file as SCSS variables                                  |
| `@namui/core/js/index`           | Every token as a JavaScript constant                              |
| `@namui/core/js/<tier>/<file>`   | One token file as constants                                       |
| `@namui/core/js/raw`             | Resolved values, one object per theme                             |
| `@namui/core`                    | `getPaletteInfo()`                                                |

## Using tokens

A token has the same name in every output:

| Token       | CSS                 | SCSS         | JS         |
| ----------- | ------------------- | ------------ | ---------- |
| `text.body` | `--namui-text-body` | `$text-body` | `TextBody` |

CSS variables, SCSS variables and JavaScript constants only work on a page that loads the variables: `@namui/core/css`, or `@namui/core/css/tokens`.

### CSS

```css
.button {
  color: var(--namui-text-on-primary);
  background: var(--namui-fill-primary);
}
```

A single token file only works when the files it references are loaded too: `semantic/text.css` points at `role/color.css`, which points at `primitive/palette.css`. Single files also don't set `color-scheme`, which the themes need. Use `@namui/core/css/tokens` unless you know which files you need.

### SCSS

```scss
@use '@namui/core/scss' as namui;

.button {
  color: namui.$text-on-primary;
  background: namui.$fill-primary;
  @include namui.text-style('label-md');
}
```

Each SCSS variable compiles to its CSS custom property (`var(--namui-text-body)`), so it follows the theme, and Sass colour functions such as `darken()` or `rgba($color, 0.5)` can't work on it.

A single file, such as `@use '@namui/core/scss/semantic/text'`, holds variables only. The mixins come from `@namui/core/scss`.

### JavaScript / TypeScript

```ts
import { TextBody, FillPrimary } from '@namui/core/js/index';
// or one file at a time:
import { TextBody } from '@namui/core/js/semantic/text';
```

Each constant holds its CSS custom property: `TextBody` is `'var(--namui-text-body)'`, so inline and CSS-in-JS styles follow the theme without re-rendering.

`getPaletteInfo()` lists the primitive palette, for example to draw swatches. Each colour name holds its `{ cssVar, hex }`, or, for a colour with steps, `[step, { cssVar, hex }]` pairs from the lowest step to the highest.

```ts
import { getPaletteInfo } from '@namui/core';

const { White, Purple } = getPaletteInfo();
```

### Raw values (no CSS)

For places that can't use CSS variables (canvas charts, React Native, HTML email, design tools), `@namui/core/js/raw` exports resolved values, one object per theme. Colours are in hex, and the app picks the theme:

```ts
import { light, dark } from '@namui/core/js/raw';

const tokens = isDark ? dark : light;
context.fillStyle = tokens.TextBody; // '#3b4655' in light, '#d9dee7' in dark
```

On the web, to read the value the page is showing now, use `getComputedStyle(element).getPropertyValue('--namui-text-body')` instead, and read it again when the theme changes.
