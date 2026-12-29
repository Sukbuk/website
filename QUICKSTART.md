# Quick start

## Requirements

- Node.js 22.12 or newer
- npm (lockfile is managed in `source/`)

## Run locally

```bash
cd source
npm ci
npm run dev
```

Vite serves the app at `http://localhost:5173/website/`.

## Update site content

Variable content is in `source/src/content/*.json`; Zod schemas and cross-file validation are in
`source/src/content/schemas/` and `source/src/content/validate.ts`. Keep route, navigation, page
registry and feature-flag changes in sync. Public proof references must remain anonymized unless
written permission to identify a client is recorded.

The interactive pages live in `source/src/pages/`; reusable controls and feature components are in
`source/src/components/`. Global theme tokens are in `source/src/styles/globals.css`.

## Validate a change

```bash
cd source
npm run check:content
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run verify` runs the full CI check, including contrast, tests, static route generation and the
public-artifact scan. The generated site is written to `source/dist/`.

## Static-site behavior

- Every enabled route receives a static HTML shell with route metadata.
- The SPA handles interactive state after load.
- Contact and booking flows prepare email drafts; they do not transmit or persist a submission.
- Scope links encode category IDs only in the versioned `b1.` token.
- Internal business material is not stored in this repository or the public artifact.

## Deployment

Pull requests to `main` run verification. A push to `main` publishes `source/dist` through GitHub
Pages. Do not deploy until brand, employment/IP and any client-identification permissions have been
reviewed by the owner.
