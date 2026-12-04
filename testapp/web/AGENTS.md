<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Makan design foundations — version 1

- Read `docs/DESIGN_SYSTEM.md`, `docs/UI_UX_STANDARDS.md` and the relevant motion/accessibility guide before visual infrastructure changes.
- `design/tokens.json` owns active colors, metrics and motion. Generate `src/design/tokens.css` with `npm run design:build`; do not edit generated CSS directly.
- The current client Figma file is `QZj8BRcu2q5Z5RodsZPyXg`, with 160 scenarios and 480 native frames in `design/figma-frames.json`. Older Figma documents in `docs/FIGMA_SYNC.md` are historical. Technical legacy scene IDs remain stable for routes/tests.
- Preserve caret-based text entry, native six-digit OTP, locale direction, account-scoped messaging/assistant state and existing backend contracts.
- Do not replace all page layouts in Phase 01 or remove historical route identities based on their names.
- Use the isolated local fixture for browser tests; distinguish source inventory, UI test evidence and production verification.
- Preserve uncommitted user work. Record changes and limits in `docs/PROGRESS.md`.

## Premium foundation contract

- Vazirmatn is the required self-hosted variable UI font; preserve its OFL notice and Next local-font preload/fallback.
- Feature icons import from `@/components/ui/icons`; direct Lucide imports belong only to the central renderer/export files. Preserve approved custom assets.
- Typography, radius and motion tokens own shared values. Avoid adding versioned component/CSS copies.
- Keep calendar vendor CSS with its component and test the date picker after stylesheet changes.
- Visual assertions follow the approved page override, not only a main component default. Record node IDs when an approved design changes a visual baseline.
- Keep the invitation-card action group physically left aligned; auth CTA remains centered on tablet/desktop.
- Snapshot matching Storage keys before deletion; the browser may reorder remaining keys after removal. Keep the variable-order regression test.
- On a validated deployment change, revoke local private references before reset I/O; a failed reset must not activate the new marker. Preserve unrelated storage and appearance preferences.
- Browser tests use isolated loopback origins/ports; never kill an unrelated local service or silently reuse an unknown server.

## Concurrent work and accessible-name regression

- Check for other writers before a final source snapshot. Never overwrite their edits, interrupt their chat, or reuse a stale patch as the current source.
- The auth help button contains a visible title and body. Preserve its natural accessible name. A policy-only or title-only aria-label hides visible label text and failed the direct Axe Label in Name check in this phase.
- Query the help button by a stable anchored name prefix when its accessible name also includes visible explanatory copy. Preserve focus return and the description element ID; do not remove content to satisfy an old exact-name selector.
