# Slack Weekly Highlights Bot

> Cursor migration note (2026-11-20): The primary working directory is `/Users/ymin/Documents/Cursor/UX AI newslettler/digest`. Legacy Codex automation IDs and timings below describe the previous workflow; activation in Cursor is unverified. This document change does not start a run, change a schedule, or authorize publication.

Use this workflow to publish a simplified weekly AI x UX highlight into an internal UX Slack channel after manual approval.

The website content sources are now separated by responsibility:

- Internal candidates come from the selected week produced through [`slack-spotlight.md`](slack-spotlight.md).
- External candidates come from the selected week produced through [`digest.md`](digest.md) and [`sources.md`](sources.md).
- The Resources Hub is evergreen and is never included automatically in the weekly Slack picker.

The Slack post is intentionally shorter than the website. It is split into two categories:

- **Internal Slack updates**: selected Slack Spotlight items with source channel and direct Slack permalink.
- **External AI updates**: selected public AI/design updates with source link.

For a richer output like a Slack doc/canvas, generate **Canvas-flavored Markdown** from the approved draft. A Canvas is better when you want a persistent newsletter-style page with headings, sections, columns, and richer formatting. A normal Slack message is better when you want a short announcement in the channel.

---

## One-Time Setup

Create a Slack app/bot and install it to the workspace with:

- `chat:write`
- Optional: `chat:write.public` only if the bot must post to public channels without being invited

Invite the bot to the target internal UX channel, then keep these values outside git:

```bash
export SLACK_BOT_TOKEN="xoxb-..."
export SLACK_CHANNEL_ID="C03NSF0EGFQ"
export SLACK_REVIEWER_ID="U07UFBBSZ9D"
export SLACK_PICKER_CHANNEL_ID="C0BJTN197PH"
```

If the Monday automation runs in a different shell or launch context than your interactive terminal, export the same variables there as well. The scripts can fall back to reviewer `U07UFBBSZ9D`, but that fallback is only a safety net and should not be treated as the normal configuration.

The current target channel is `#china-ux-group-internal` (`C03NSF0EGFQ`).
Use the channel ID instead of the channel name so posting stays stable if the channel is renamed.
Use `SLACK_PICKER_CHANNEL_ID` for the collaborative approval picker. `SLACK_REVIEWER_ID` remains the direct status-notification fallback.

---

## Weekly Workflow

The intended newsletter website refresh time is Monday at 10:00 (Asia/Shanghai); the previous Codex schedule does not establish that a Cursor schedule is active. Generate the Slack highlights draft only after that refresh has completed and `automation-status/weekly-refresh-status.json` says `status: "published"`, so the picker uses the newly published ISO calendar week from B.Pages. The recommended Slack draft window is Monday around 11:30 to leave room for source fetching, media preparation, GitHub push, and B.Pages publishing.

For the next weekly share, use the Canvas version represented by `https://booking.enterprise.slack.com/docs/T0AMUUBC7/F0BEHNEPZT9`: two columns for Internal Slack updates and External AI updates, concise headlines, one `Why UXers care` line per item, direct Slack message links for internal items, source links/media-preview links for external items, and an `SH` title prefix.

The legacy Codex Monday-picker automation ID is `weekly-ai-ux-slack-highlights-picker`. Its intended sequence is to run after the website refresh and send the complete candidate picker to review group chat `C0BJTN197PH`. The equivalent Cursor automation has not been verified as active. Final sharing to `#china-ux-group-internal` still requires explicit selected item numbers and approval in that group chat.

1. Confirm the website refresh completed:

```bash
node scripts/check-weekly-refresh-ready.mjs
```

Optional preflight checks before sending the picker:

```bash
node scripts/check-source-access.mjs
```

If this fails, do not generate a picker. Send Monica the status failure and rerun or repair the website refresh first.

2. Generate the editable Slack draft:

```bash
node scripts/generate-slack-weekly-draft.mjs
```

This creates:

```text
drafts/slack-weekly-highlights-YYYY-MM-DD.json
drafts/slack-weekly-highlights-YYYY-MM-DD.md
```

By default, the draft includes up to 50 candidates per category so the private picker acts as a complete weekly review list, not only a short auto-ranked shortlist. The generator reads both static website cards and cards injected from the website's backfilled source arrays.

3. Send the picker to the review group chat:

```bash
node scripts/generate-slack-weekly-picker.mjs --post --reviewer-id C0BJTN197PH drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

The picker is a numbered list based on all candidates parsed from the refreshed public-safe website. A reviewer can reply in Slack with:

```text
Internal: 1, 3, 6
External: 2, 4, 5
Output: canvas
```

Canvas is the required default for `#china-ux-group-internal`. Do not offer or generate the final message-only format unless Monica explicitly requests an exception.
If the complete weekly picker is too long for one Slack message, the sender splits it into numbered preview parts while keeping the item numbers stable.

To preview the picker locally without sending:

```bash
node scripts/generate-slack-weekly-picker.mjs --dry-run drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

4. Apply Monica's picks to the draft:

```bash
node scripts/process-slack-weekly-selection.mjs --selection "Internal: 1, 3, 6 External: 2, 4, 5 Output: canvas" drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

This updates:

```text
drafts/slack-weekly-highlights-YYYY-MM-DD.json
drafts/slack-weekly-highlights-YYYY-MM-DD.md
```

For manual CLI-only selection, `scripts/apply-slack-weekly-selection.mjs` is still available, but `process-slack-weekly-selection.mjs` matches Monica's Slack reply format directly.

5. If needed, manually review the JSON draft:

- Keep `selected: true` only on the items you want to publish.
- Keep up to 3 internal Slack updates.
- Keep up to 3 external AI updates.
- Set `approved: true` only when the message is ready.
- Optionally set `publish.channelId` if you do not want to use `SLACK_CHANNEL_ID`.

6. Preview the Slack message:

```bash
node scripts/publish-slack-weekly.mjs --dry-run drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

7. Post immediately:

```bash
node scripts/publish-slack-weekly.mjs --post drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

Or schedule the approved post for later on Monday:

```bash
node scripts/publish-slack-weekly.mjs --schedule-at 2026-07-06T15:00:00+08:00 drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

The publisher refuses to post or schedule unless `approved` is `true`.

---

## Canvas Output

The linked HITL example is a Slack Canvas. It uses Canvas-flavored Markdown, especially:

```markdown
::: {.layout}
::: {.column}
### Column one
Content here
:::
::: {.column}
### Column two
Content here
:::
:::
```

Generate a Canvas-ready version of the approved weekly draft:

```bash
node scripts/generate-slack-weekly-canvas.mjs drafts/slack-weekly-highlights-YYYY-MM-DD.json
```

This creates:

```text
drafts/slack-weekly-highlights-YYYY-MM-DD.canvas.md
```

The generated Canvas has:

- a short intro
- a callout linking the Canvas back to the full website digest
- a two-column layout:
  - Internal Slack updates
  - External AI updates
- clickable source links for each selected item

Use this when the weekly Slack output should look like a lightweight internal newsletter doc instead of a compact channel post.

---

## Selection Guidance

Choose highlights that help UXers decide what to try, read, or discuss this week.

For **internal Slack updates**, prioritize:

- shipped or available internal tools
- reusable recordings, decks, templates, workflows, or prompts
- research, design, content, prototyping, or design-system impact
- direct Slack source links that readers can inspect

For **external AI updates**, prioritize:

- major Figma, Claude, OpenAI, Google, or design-tool changes
- workflow examples close to UX/product roles
- strategic reads from NN/g, Lenny's Newsletter, UX Collective, or similar sources
- items that sharpen UX judgment, critique, research, or AI-builder practices

Avoid long lists. The Slack bot should be a doorway into the full digest, not a duplicate of it.
