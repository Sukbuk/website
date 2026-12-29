# Project lessons

## Public/private boundary

- The public deployment artifact is `source/dist`; never copy internal business records or commercial
  material into the website worktree.
- Keep a build-time scan over the emitted artifact. Source review alone does not prove what ships.
- Client and employer identifiers should not be exposed by default; keep approved public proof
  anonymized and do not invent substitute claims.

## Content and implementation

- After changing JSON content or schemas, run content validation and TypeScript checks before moving
  on to presentation work.
- Re-read the complete diff after editing content; preserving exact neighboring fields matters.
- Prepared email drafts are not delivered messages. UI status must describe the actual browser action.
- Label unverified names, figures, availability and response expectations as placeholders; do not turn
  an assumption into a public claim.
- Add tests for changed behavior, not constants or framework behavior.
