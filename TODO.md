# Repository — TODO

Repo-wide work that isn't done yet. Package-specific work lives in that package's own `TODO.md`.

## CI and deploys

- [ ] Make the main-site deploy cheaper (`.github/workflows/deploy-main-site.yml`). Today every
      merge to `main` runs `pnpm i` (roughly 20–40 seconds) just to ask Turbo whether `main-site`
      changed, and most merges don't change it. The build itself is already nearly free: it replays
      from the cache CI saved. Options, worked out on 2026-11-21:
  1. **Check first, install only if needed.** Ask Turbo on its own, before the install:
     `pnpm dlx turbo@<version> ls --affected --filter=main-site` gave the right answer in about 2
     seconds in a clone with no `node_modules` (Turbo 2.11.10). The version has to be spelled out:
     read it from the `turbo-latest` catalog in `pnpm-workspace.yaml`, and fail if it can't be
     found. Keeps "every merged change goes live".
  2. **CI hands over the built site.** On `main`, `ci.yml` uploads each package's deployable output,
     listed in a new package setting (say `ci.outputs`, like `ci.artifacts` but on success), and the
     deploy downloads `main-site`'s and publishes it with no install or build. Costs: downloading
     another run's artifact (`actions: read`), a second path for the "Run workflow" button (which
     has no CI run to take a build from), and artifacts that expire. Saves only ~30 seconds over
     option 1, and only on merges that change the site.
  3. **Release by version.** Deploy when `version` in `apps/main-site/package.json` differs from the
     commit before (`git show HEAD^:apps/main-site/package.json | jq -r .version`): no install, no
     Turbo. Changes the policy to "the site goes live when its version is bumped". A forgotten bump
     fails silently, unless a pull request check fails when `apps/main-site/` changed without one,
     and dependency upgrades no longer deploy by themselves. Changesets is already set up
     (`.changeset/config.json`) if releases need more than manual bumps.

  Leaning towards option 1 if every change should go live, option 3 for deliberate releases.

## Changeset for @meowllow

Just make sure that changeset is working properly for this. Might need to get a better understanding of what changeset actually do

## Rebuild doc page once we have components

We are currently using the storybook doc page and then using a lot of css overrides to make it looks like our system. We will re-build this using our actual components
