# Doscientos UI

Read [docs/architecture.md](docs/architecture.md), the public API in src/index.ts,
[DESIGN-GUIDELINES.md](DESIGN-GUIDELINES.md), and the relevant stories before editing.

- Use React 19, React Aria, Tailwind v4, pnpm and the existing shared configs.
  Do not introduce a second primitive system or framework dependencies.
- Keep product entities, fetching, persistence, authorization and routing in the app.
- Source layers have enforceable dependency boundaries. Do not import the package
  barrel from its own implementation, or introduce a circular dependency.
- Keep props, ref behavior, slots, tokens, exports and translations compatible.
  New public modules must be explicitly exported from src/index.ts.
- Colocate stories and tests with their implementation; recipes live in src/stories.
- Run pnpm quality, pnpm build, node scripts/check-consumer.mjs and relevant
  Storybook tests before publishing. Do not change the API baseline to hide removals.
