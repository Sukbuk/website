# Public site engine

The website is a static AEC technology experience. JSON manifests define its public content,
navigation, routes and tools; small TypeScript modules implement the interactions.

## Boundaries

- The public site describes capabilities, practical opportunities, trade-offs and anonymized work.
- It does not publish commercial terms or carry internal CRM, pipeline or GTM data.
- Contact and booking flows prepare an email draft. They do not claim to transmit or record it.
- Scope tokens encode category identifiers only. Never add names, contact details, notes or client
  information to a token.
- Production deployment publishes only `source/dist`.

## Content and routing

`source/src/content/*.json` contains the public content. `source/src/content/schemas/` defines the
Zod contracts, and `source/src/content/validate.ts` checks references across collections and routes.
The runtime imports the typed content entry point in `source/src/content/index.ts`; validation stays
in the build-time scripts.

`source/src/content/engine.json` is the route and navigation manifest. `source/src/engine/pages.ts`
maps each page identifier to its component. Keep page identifiers, route entries, feature keys and
navigation references synchronized.

## Engine areas

| Area | Responsibility |
| --- | --- |
| `routing` | Route matching, route metadata and static URL expansion. |
| `recommend` | Capability matching and readiness scoring. |
| `scheduling` | Local availability display, time-zone conversion and email-draft details. |
| `runtime` | Feature flags, local preferences, behavior signals, search and keyboard actions. |
| `brief` | Versioned `b1.` category-only share links. |
| `learn` | Small helpers for the toolkit, radar and insights. |
| `static` | Route shells, structured data, sitemap, robots, manifest and `llms.txt`. |
| `react` | Browser wiring for stores, search and page interactions. |

## Static output

`npm run build` validates content, bundles the SPA, emits route-specific HTML shells, then checks the
entire `dist/` artifact for monetary amounts and internal commercial terms. The GitHub Pages workflow
uses `npm run verify` and publishes only `source/dist`.

## Commands

Run from `source/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local Vite server. |
| `npm run check:content` | Validate schemas, references and brand configuration. |
| `npm run typecheck` | TypeScript check, including tests. |
| `npm run lint` | Oxlint. |
| `npm test` | Vitest unit tests. |
| `npm run build` | Build and emit the static site, including the public-artifact scan. |
| `npm run verify` | Full local CI verification. |

## Extending safely

1. Update a content schema and its JSON together.
2. Keep routes, navigation, page registry and feature keys consistent.
3. Add a focused test for new interactive behavior.
4. Run `npm run verify`.
5. Inspect the generated site and confirm no internal material entered `dist/`.
