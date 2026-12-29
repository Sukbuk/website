# Public site refresh

## Public experience

- [x] Replace public service packages with capability-oriented content.
- [x] Remove the public pricing, quote, CRM and lead-pipeline routes and modules.
- [x] Add the workflow brief, category-only `b1.` links and mailto-based intake.
- [x] Replace cost/payback content with a visitor-input workflow-capacity estimate.
- [x] Anonymize project examples and remove employer names from the public experience data.
- [x] Move obsolete planning and internal operating documents out of the public worktree.
- [x] Add a production-artifact guard for commercial terms and monetary amounts.
- [x] Run content validation, typecheck, lint, all unit tests, build and static-output scan after the final edits.
- [x] Inspect the built site across routes, viewport sizes, keyboard navigation and reduced motion.
- [ ] Obtain human review for the placeholder brand, employment/IP boundaries and any desired client identification.

## Review notes

- Final `npm run verify` passed: 11 test files / 150 tests, 25 static route shells and 61 scanned
  public files. The emitted-site guard found no commercial terms or monetary amounts. Lint completed
  with existing warnings.
- Preview checks covered desktop and mobile navigation, the workflow brief and services routes,
  keyboard activation of the skip link, reduced-motion CSS, and widths of 320, 375, 768, 1024, 1280
  and 1920px without horizontal overflow. Brief context selects now stay within their responsive
  grid cells, and the home workflow diagram stacks below its wide layout breakpoint.
- The public site remains a static proof of concept; forms prepare email drafts and do not record or
  transmit submissions.
- A selected call slot is only a request until confirmed.
- The name in the brand configuration is a placeholder, not a clearance result.
- No deployment was initiated.
