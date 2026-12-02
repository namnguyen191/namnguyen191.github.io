# Contributing to @meowllow/react

## Component styles

- Put every rule inside `@layer meowllow.components`. A rule left outside beats apps' overrides, and
  nothing checks this.
- Don't repeat what Meowllow's reset sets for every element, such as `box-sizing`.
- Make states that can be true together exclude each other (`:hover:not(:active)`).

## Testing

Follow [`TESTING.md`](./TESTING.md).
