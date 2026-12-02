# Contributing to @meowllow/core

## Development

From the repository root:

```sh
pnpm install
pnpm turbo run build check-types test lint --filter=@meowllow/core
pnpm format:check
```

Turbo runs the `tokens` task before `build`, `test` and `lint`. Running `pnpm build` inside the
package only works once `src/generated/` exists. Which is why it is better to run `build` through Turbo since we've setup that relationship and Turbo will run the tasks automatically for us in the right order.

## Adding or changing a token

1. Edit the JSON in `tokens/`. Files use the [Design Tokens (DTCG)](https://www.designtokens.org/)
   format: `$value` holds the value, `$type` the kind of token, and `{color.neutral.800}` references
   another token.

   The exception is `tokens/primitive/palette.json`, which is generated. Change
   `src/scripts/palette_generator/seed.ts` instead, then run
   `pnpm turbo run generate-palette --filter=@meowllow/core`.

2. Rebuild the generated files:

   ```sh
   pnpm turbo run tokens --filter=@meowllow/core
   ```

   This runs [Style Dictionary](https://styledictionary.com/) (configured in
   `style-dictionary.config.ts`) and writes CSS, SCSS and JS into `src/generated/`. Never edit
   `src/generated/` by hand; it is overwritten on every build.

A new JSON file in `tokens/` automatically becomes its own output file in every format and is added
to the index files.

## Semantic colour tokens

`$value` holds the light theme. The dark value and the contrast pairings sit in the token's
`$extensions`, under `meowllow`:

```json
"body": {
  "$value": "{color.neutral.800}",
  "$description": "Body text, the default for content.",
  "$extensions": {
    "meowllow": {
      "dark": "{color.neutral.200}",
      "contrast": { "min": 4.5, "on": ["surface.page", "surface.card"] }
    }
  }
}
```

- The name starts with `text`, `icon`, `border`, `surface` or `fill`.
- Both themes reference the role tier (`color.*`).
- A text, icon or border token declares `contrast`: a `min` of 4.5 or 3, and in `on` every surface
  or fill it can sit on, by token name.
- Surfaces, fills, and tokens named `subtle` or `disabled` declare no `contrast`.

The `tokens` task checks these rules and every declared pairing in both themes, and fails on any
problem.

## Adding a semantic spacing or sizing token

A spacing that only one component uses reads a spacing primitive directly (`spacing.16`). It becomes
a semantic token when a second component or framework has to match it, as the padding of controls
(Button, Input and Select) does. A few very common shared tokens, like `control`, are added ahead of
that when real values give evidence for them, and the component that owns those values reads them so
there is one source of truth.

## Sass helpers

Each helper is one file in `src/scss/` (such as `_focus-ring.scss`), forwarded from
`src/scss/_index.scss`. A helper that several components are certain to need starts here; any other
starts in the component package that first needs it, and moves here when a second component or
framework does.

## Fonts

`src/fonts/<font>/` holds each font in a WOFF2 container, converted from the original download
without changes: same glyphs and metadata, not subset. The OFL counts a subset as a modified font,
which can't keep a reserved name, and both fonts reserve theirs. Each font's license (`OFL.txt`)
sits next to it.

To convert a face, with [fontTools](https://github.com/fonttools/fonttools)
(`pip install fonttools brotli`):

```sh
fonttools ttLib.woff2 compress -o src/fonts/<font>/<Face>.woff2 <Face>.ttf
```

## Supported browsers

The list is in two places, which must change together: "Setup" in the [README](./README.md), for
apps outside this repository, and `MODERN_CSS_TARGET` in
[`css-target.ts`](../../shared-configs/vite/css-target.ts), for builds inside it.
