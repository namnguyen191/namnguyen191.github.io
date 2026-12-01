# Working in this repository

A pnpm and Turborepo monorepo.

## Map

Meowllow, the design system:

| Path                            | What it is                                              |
| ------------------------------- | ------------------------------------------------------- |
| `packages/meowllow/core`        | `@meowllow/core`: design tokens, CSS and Sass helpers   |
| `packages/meowllow/react`       | `@meowllow/react`: React components                     |
| `apps/meowllow-react-storybook` | Meowllow's documentation, and `@meowllow/react`'s tests |

Everything else:

| Path                         | What it is                                     |
| ---------------------------- | ---------------------------------------------- |
| `packages/shared-configs`    | Shared TypeScript and oxlint configs           |
| `apps/main-site`             | My personal website, this is my portfolio site |
| `angular-workspace`          | Angular apps and libraries                     |
| Other `apps/*`, `packages/*` | Smaller apps and helpers                       |

Before changing an app or package, read its `CONTRIBUTING.md`, if it has one.

Work is done when formatting, lint, types and tests pass for every package it affects.

## Rules

- **Lint rules stay on.** Fix the code instead of disabling a rule. If a rule really doesn't fit a
  case, say why and ask before disabling it.
- **The name is Meowllow** in prose. Package names and code use `meowllow`.
- **Small files**, each with one job.
- **Comments say why, not what**, and a convention is explained once (in a `CONTRIBUTING.md`,
  `TESTING.md` or README), not in a header repeated in every file that follows it.
- **Documentation is concise and to the point**: token descriptions, comments, READMEs. One short
  sentence where one is enough: what to use it for or avoid, and a reason only when it isn't
  obvious. No process notes ("decided in step 3"), and no links to files that won't stay (process
  notes, TODO lists).
- **A rule that's easy to get wrong is checked**, by a lint rule, a type or a test, rather than
  written down.
- **Flaky tests** are fixed, never retried or loosened.
