# Testing @meowllow/react

**The tests for this package live and run in
[`apps/meowllow-react-storybook`](../../../apps/meowllow-react-storybook)**, not here. Run them with
`pnpm --filter meowllow-react-storybook test`. This package's own `pnpm test` only says where they
are.

## What is required:

- Every line of the component ran in a test (100% coverage).
- No accessibility rule fails, in either theme.
- A reference picture for every story, in both themes, on your machine and in CI.
- For a control (a button, an input, a select): a test that each size is exactly its `min-height`
  tall and on the 4px grid, using
  [`expectFixedHeight`](../../../apps/meowllow-react-storybook/src/common.ts). Content that doesn't
  fit grows a control by a fraction of a pixel, which is easy to miss.

## Guidelines:

1. **Stories for everything people need to see**: the resting state, each variant and size,
   disabled, content that doesn't fit, and each interaction state (hover, pressed, focus) forced on
   in a `test-only` story.
2. **Behaviour tests** (`Story.test()`): what the user does and what happens. A click, Enter and
   Space, Tab reaching it or skipping it, disabled doing nothing.
3. **The contract tests**: a `className` is added to Meowllow's, other props reach the root element,
   `ref` gives the root element. Until a shared helper exists, follow the Button's.
4. **Type tests** for the component's own props and decisions, in `<Name>.test-d.tsx`
   (below).
5. **Unit tests** in Node for any logic that needs no rendering, as `*.test.ts(x)` beside the code.
6. **Look at every new picture** before committing it. This is also the manual accessibility check:
   the focus ring is easy to see, disabled looks unavailable. A component with behaviour a button
   doesn't have (announcements, focus that moves) also gets one pass with a real screen reader.
7. **Push**: CI fails on its missing pictures and uploads them. Copy them back (see
   [the app's README](../../../apps/meowllow-react-storybook/README.md)) and push again.

## Running, debugging and updating

The commands, and how the reference pictures and CI's copies work, are in
[the app's README](../../../apps/meowllow-react-storybook/README.md). The ones needed most:

| To                                     | Run                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| Run every test                         | `pnpm --filter meowllow-react-storybook test`                                 |
| Accept pictures you changed on purpose | `pnpm --filter meowllow-react-storybook test:update`, then review each in git |
| Watch the tests in a visible browser   | `pnpm --filter meowllow-react-storybook exec vitest --browser.headless=false` |
| Run them from Storybook                | `pnpm --filter meowllow-react-storybook dev`, then the testing panel          |

When a test fails in CI, the run's `ci-artifacts` artifact has what CI drew, laid out like the
repository: under `apps/meowllow-react-storybook/`, `.vitest/attachments/` for a picture that didn't
match, and `__screenshots__/gh-action-…/` for missing ones. Where the new ones go is in the app's
README.

## What isn't tested, on purpose

- **Markup snapshots**: they fail on harmless changes and pass on visual bugs. Pictures hold the
  look.
- **Every native prop**: one or two representative ones prove props reach the element.
- **React's own prop types**: the compiler already rejects loosening them.
- **Styles, value by value**: pictures hold them. `toHaveStyle` only for a property a picture can't
  show (the disabled cursor).
- **Promises that need no test of their own**, judged case by case (for example, that hover changes
  nothing on a disabled Button was dropped as not worth a test).

## Not covered yet

- **Forced-colours mode** (Windows High Contrast). Headless Chromium on macOS switches it on without
  drawing it; whether it draws on Linux hasn't been checked.
- **The built package in a real app**: only static checks run.
- **Browsers other than Chromium.**
- **Pictures of deleted or renamed stories**: nothing flags them. Delete them from both sets
  yourself.
