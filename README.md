# SukSmith AEC technology studio

A static, interactive proof of concept for an independent AEC technology practice. The public
experience focuses on capabilities, workflow opportunities, practical constraints and anonymized
work stories. It does not publish commercial terms or collect leads into a server-side system.

## Public experience

| Area | Purpose |
| --- | --- |
| Capabilities | Explore workflow discovery, software integration, automation, platform work and adoption. |
| Scope brief | Select role, situation, capability and platform IDs; create a shareable `b1.` brief or email draft. |
| Opportunity sizer | Estimate how much team capacity is associated with a repeatable workflow using visitor inputs. |
| Readiness and radar | Reflect on process, data, automation, people and technology choices. |
| Work and insights | Review anonymized examples and practical AEC technology field notes. |
| Contact and booking | Prepare an email draft; a selected call time remains a request until confirmed. |

The site is intentionally static. Form flows prepare email drafts and do not claim to transmit,
store or confirm a submission. Personal details and free-text notes are not encoded in brief links.

## Development

Requires Node.js 22.12 or newer.

```bash
cd source
npm ci
npm run dev
npm run verify
```

The build validates the content, checks theme contrast and types, runs unit tests, builds the SPA,
emits route-specific static shells and scans the complete public artifact for commercial terms.
Tests are in `tests/unit/`.

Read [QUICKSTART.md](QUICKSTART.md) for editing and local validation steps, and
[docs/engine/ENGINE.md](docs/engine/ENGINE.md) for the current architecture.

## Repository boundary

This repository contains only the public website and its public documentation. The deployment
workflow publishes `source/dist`; internal operating material must remain outside this worktree
and must never be copied into the site build.

## Deployment

The GitHub Actions workflow validates changes on pull requests to `main` and publishes `source/dist`
on pushes to `main`. This repository's project site uses the `/website/` base path.

Deployment and brand, employment, and client-permission clearances are separate launch decisions.
