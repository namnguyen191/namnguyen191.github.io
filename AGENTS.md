# Working in this repository

A pnpm and Turborepo monorepo.

## Map

Nam UI, the design system:

| Path                          | What it is                                          |
| ----------------------------- | --------------------------------------------------- |
| `packages/nam-ui/core`        | `@nam-ui/core`: design tokens, CSS and Sass helpers |
| `packages/nam-ui/react`       | `@nam-ui/react`: React components                   |
| `apps/nam-ui-react-storybook` | The documentation and the tests of `@nam-ui/react`  |

Everything else:

| Path                         | What it is                                     |
| ---------------------------- | ---------------------------------------------- |
| `packages/shared-configs`    | Shared TypeScript and oxlint configs           |
| `apps/main-site`             | My personal website, this is my portfolio site |
| `angular-workspace`          | Angular apps and libraries                     |
| Other `apps/*`, `packages/*` | Smaller apps and helpers                       |

Work is done when formatting, lint, types and tests pass for every package it affects.

## Rules

- **Lint rules stay on.** Fix the code instead of disabling a rule. If a rule really doesn't fit a
  case, say why and ask before disabling it.
- **Small files**, each with one job.
- **Comments say why, not what**, and a convention is explained once (in a `TESTING.md` or a
  README), not in a header repeated in every file that follows it.
- **A rule that's easy to get wrong is checked**, by a lint rule, a type or a test, rather than
  written down.
- **Flaky tests** are fixed, never retried or loosened.
