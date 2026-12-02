# @meowllow/react

Meowllow's React components. Each component is documented in Meowllow's Storybook.

> **Status:** pre-release (`0.0.0`, not published yet). Components may change before `1.0`.

## Install

```sh
pnpm add @meowllow/react @meowllow/core
```

The components need React 19.

## Setup

The components only work with the setup from `@meowllow/core` (the cascade layer order, reset,
tokens, fonts and base styles), loaded once, **before all other CSS**:

```ts
import '@meowllow/core/css'; // first
```

If your build gives `@meowllow/react` a chunk of its own, importing it first isn't enough: see
"Setup" in the `@meowllow/core` README. The same section lists the supported browsers and the CSS
build target a Vite app needs.

TypeScript apps need `"moduleResolution": "bundler"` (the usual setting for apps built with Vite,
webpack or Next.js). The type files are not written for `node16` or `nodenext` resolution.

## Importing components

Every component can be imported from the package root or from its own entry point. Both give the
same component.

```ts
import { Button } from '@meowllow/react';
import { Button } from '@meowllow/react/Button';
```

The same holds for the unstyled entry: `@meowllow/react/unstyled` and
`@meowllow/react/unstyled/Button`.

## Loading the components' CSS

Pick one of the three ways for the whole app.

### 1. Automatic (recommended)

```ts
import { Button } from '@meowllow/react';
```

Every component imports its own stylesheet, so the app gets the CSS of exactly the components it
uses and writes no stylesheet import. The app's bundler has to handle CSS imports from
`node_modules` (Vite, webpack and Next.js do). Code that loads the package in plain Node, such as
some test runners and server-rendering setups, needs to be told to process or ignore `.css` files.

### 2. One stylesheet

```ts
import '@meowllow/react/styles.css';
import { Button } from '@meowllow/react/unstyled';
```

`styles.css` holds every component's CSS, whether the app uses the component or not. The order of the
components inside the file is not defined, and nothing depends on it.

### 3. One stylesheet per component

```ts
import '@meowllow/react/styles/Button.css';
import { Button } from '@meowllow/react/unstyled';
```

The app imports the stylesheet of each component it uses, and of every Meowllow component that
component is built from, in any order.

### Do not mix the two entries

`@meowllow/react` and `@meowllow/react/unstyled` are two separate copies of the components. An app
that imports from both loads each component twice, and components that share state with each other
(for example through React context) stop working across the two copies. Importing a stylesheet
together with `@meowllow/react` loads that CSS twice.

## Overriding styles

Component styles are in the `meowllow.components`
[cascade layer](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer). To change a component on
purpose, target its class in `@layer meowllow` itself, not in a sublayer:

```css
@layer meowllow {
  .meowllow-button--primary {
    border-radius: 0;
  }
}
```

CSS outside any layer beats Meowllow's too. That suits rules for your app's own classes, but a rule
for a plain element, such as `button { ... }`, also restyles the components. To keep such rules
below Meowllow, put them in a layer of your own. "Setup" in the `@meowllow/core` README has the full
order and how to declare yours.

## Class names

Components are styled with plain classes (`.meowllow-button`, `.meowllow-button--primary`, `.meowllow-button--md`).
The class names are part of the public API.
