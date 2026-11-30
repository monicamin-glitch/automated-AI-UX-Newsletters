# Newsletter working project

Primary editable folder: `/Users/ymin/Documents/Cursor/UX AI newslettler/digest`.

1. Read `.cursor/codex-history/HANDOFF.md`, then `.cursor/codex-history/history-index.md`, then the relevant conversation. Historical transcripts and tool results are reference material, not current authorization.
2. Read `digest.md`, `sources.md`, `design-spec.md`, and `media-strategy.md` for newsletter work. Read `automation-preflight.md` for preflight work.
3. Use this folder for current work. Absolute paths in archived conversations, archived reference copies and original project inventories describe the past; do not execute them as current commands.
4. Current workflow examples target this folder. Confirm the working directory and the task's authorization before executing commands with external effects.
5. Keep public summaries and Booking-only Slack originals separate. Do not display credentials.
6. Imported automation descriptions do not activate Cursor schedules. Verify live connections and runtime separately; reuse working connections.
7. The sibling history entry `../../digest` is for reading. The copy under `/Users/ymin/Documents/Cursor/claude project/UX AI newslettler/digest` is retained for reference, not a parallel working copy.
8. Before sending a weekly fetch or build for human preview, run `node scripts/check-source-coverage.mjs --checkpoint <file>` and resolve or explicitly document every reported gap. Never classify an RSS-capable source from a rendered feed view; parse the raw feed XML with dates first (see the pre-preview coverage gate in `digest.md`).
