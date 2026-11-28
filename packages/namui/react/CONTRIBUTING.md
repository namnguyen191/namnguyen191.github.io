# Contributing to @namui/react

## Component styles

- Put every rule inside `namui.component-layer`. A rule left outside beats apps' overrides, and
  nothing checks this.
- Don't repeat what namui's reset sets for every element, such as `box-sizing`.
- Don't rely on stylesheet load order.
- Make states that can be true together exclude each other (`:hover:not(:active)`).

## Testing

Follow [`TESTING.md`](./TESTING.md).
