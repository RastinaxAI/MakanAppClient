<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Premium UI foundations

- Use the local Vazirmatn variable font and retain its OFL notice.
- Import feature icons through `@/components/ui/icons`; the central Icon preserves SVG props/ref and accessible names.
- Keep owner API/auth/access-context behavior separate from the client application.
- Full page redesign and final density alignment are separate from this foundation phase. The shared design reference is recorded in the client docs/FIGMA_SYNC.md.
