# Architecture and contribution

## Source layout

| Directory       | Responsibility                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------ |
| src/utils       | Pure functions; no React or component dependencies                                               |
| src/foundations | Theme, UI contexts, locale, design and interaction primitives                                    |
| src/hooks       | Reusable React behavior, independent of components                                               |
| src/components  | Reusable visual families grouped by actions, forms, navigation, overlays, data display, feedback |
| src/patterns    | Higher-level composition: tables, application shell, forms and operational workflows             |
| src/stories     | Documentation and multi-component recipes                                                        |
| src/styles      | Shared CSS by responsibility; component-specific CSS stays beside its implementation             |
| src/test        | Shared test configuration and cross-cutting tests                                                |

Dependencies may flow from patterns to components, hooks, foundations and utils;
components may depend on hooks, foundations and utils; hooks may depend on
foundations and utils; foundations may depend on utils only. Same-layer imports
are allowed but must remain acyclic. Use direct internal imports, never the public
package barrel. The architecture check enforces these boundaries.

## Add a component

1. Place it in the appropriate family. Prefer composition to duplicating behavior.
2. Keep the primary component in kebab-case .tsx. Use additional modules for
   complex state, types, variants or pure logic only when useful. Keep tests and
   stories next to the code.
3. Follow public prop conventions in the README and use semantic tokens.
4. Add only intended public modules to src/index.ts. The build derives all
   subpaths from that barrel; a helper does not become public just because it
   exists. The folder name is the subpath, independent of its category.
5. Add accessible stories for normal, disabled, pending, empty and error states
   as applicable, and behavioral tests. Avoid exposing implementation details.

Run pnpm ui:list to locate a public family, pnpm check:architecture to verify
boundaries, pnpm dev for package watch, and pnpm storybook for visual development.
Restart package watch if the public entrypoint set changes.

## Distribution contract

The root and existing component subpaths remain stable across internal moves.
Both ESM and CJS use shared chunks so mixed subpath imports within one format
reuse the same component and context instances. The pure utils entry remains
separate and server-safe. The CJS and ESM declarations are exposed through
matching package export conditions.

CSS is compiled once from src/styles.css. Its ordered imports deliberately
preserve the existing cascade, including unlayered rules and Tailwind layers.
Consumers continue importing @doscientos/ui/styles.css once.

The packed consumer checks verify every previously published runtime symbol,
ESM/CJS parity, shared component identity, representative TypeScript imports and
bundle budgets. Run pnpm build before node scripts/check-consumer.mjs.
The baseline is a backward compatibility floor, not a whitelist: additions are
allowed; removals require an explicit breaking-change decision and migration.

## Definición de terminado

A component must have a public guide row in docs/component-guide.tsv, a colocated
storybook story if visual, tests for critical behaviors and an accessible name.
Run pnpm ui:check, pnpm build, pnpm build-storybook and pnpm benchmark. The exported
catalogue and docs are generated, never edited by hand. CI checks the npm artifact
against the catalogue and fails on unexpected public exports or missing stories.

The benchmark compiles three real Vite consumers, including React and third-party
dependencies: button via root, button via subpath, and a virtualized table,
combobox and calendar. Gzip budgets are versioned in scripts/benchmark-budgets.json.
It also renders a server-side provider/button and checks table query serialization.
It is not a production app load-time benchmark; framework-specific hydration
must be tested in actual Next.js and TanStack Start consumers.
