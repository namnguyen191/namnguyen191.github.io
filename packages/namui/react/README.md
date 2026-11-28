# @namui/react

namui's React components. They are styled with the tokens from `@namui/core`, so the app loads
those once:

```ts
import '@namui/core/css';
import '@namui/core/fonts'; // optional: the Quicksand typeface
```

TypeScript apps need `"moduleResolution": "bundler"` (the usual setting for apps built with Vite,
webpack or Next.js). The type files are not written for `node16` or `nodenext` resolution.

## Importing components

Every component can be imported from the package root or from its own entry point. Both give the
same component.

```ts
import { Button } from '@namui/react';
import { Button } from '@namui/react/Button';
```

The same holds for the unstyled entry: `@namui/react/unstyled` and `@namui/react/unstyled/Button`.

## Loading the components' CSS

Pick one of the three ways for the whole app.

### 1. Automatic (recommended)

```ts
import { Button } from '@namui/react';
```

Every component imports its own stylesheet, so the app gets the CSS of exactly the components it
uses and writes no stylesheet import. The app's bundler has to handle CSS imports from
`node_modules` (Vite, webpack and Next.js do). Code that loads the package in plain Node, such as
some test runners and server-rendering setups, needs to be told to process or ignore `.css` files.

### 2. One stylesheet

```ts
import '@namui/react/styles.css';
import { Button } from '@namui/react/unstyled';
```

`styles.css` holds every component's CSS, whether the app uses the component or not. The order of the
components inside the file is not defined, and nothing depends on it.

### 3. One stylesheet per component

```ts
import '@namui/react/styles/Button.css';
import { Button } from '@namui/react/unstyled';
```

The app imports the stylesheet of each component it uses, and of every namui component that
component is built from, in any order.

### Do not mix the two entries

`@namui/react` and `@namui/react/unstyled` are two separate copies of the components. An app that
imports from both loads each component twice, and components that share state with each other (for
example through React context) stop working across the two copies. Importing a stylesheet together
with `@namui/react` loads that CSS twice.

## Overriding styles

Component styles are in the `namui.components`
[cascade layer](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer). Declare the layer order in
CSS that loads before any namui stylesheet:

```css
@layer namui-reset, app, namui;
```

- Put rules for plain elements, such as `button { ... }`, in `@layer app`, so they don't restyle the
  components.
- Rules that target only your app's own classes can stay outside any layer. They beat namui's.

To change a component on purpose, target its class in `@layer namui` itself, not in a sublayer:

```css
@layer namui {
  .namui-button--primary {
    border-radius: 0;
  }
}
```

## Class names

Components are styled with plain classes (`.namui-button`, `.namui-button--primary`, `.namui-button--md`).
The class names are part of the public API.
