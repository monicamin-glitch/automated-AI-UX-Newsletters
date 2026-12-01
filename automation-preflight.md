# Auth Preflight — AI UX Newsletter

> Cursor migration note (2026-11-20): The primary working directory is `/Users/ymin/Documents/Cursor/UX AI newslettler/digest`. Legacy Codex automation IDs and timings below describe the previous workflow; activation in Cursor is unverified. This document change does not start a run, change a schedule, or authorize publication.

Legacy Codex automation ID: `daily-ai-ux-newsletter-auth-preflight`
Intended schedule from the previous workflow: **Monday 09:00 + Thursday 09:00** (Asia/Shanghai). Cursor activation is not yet verified.
Project path: `/Users/ymin/Documents/Cursor/UX AI newslettler/digest`

---

## Purpose

Detect and, where safe, repair auth/access issues before the Monday 10:00 weekly refresh.

Monday 09:00 is the final gate (1 hour before the refresh). Thursday catches rolling token expiry with time to repair before Monday.

This automation does **not**:
- Fetch or write newsletter content
- Edit `index.html` or article cards
- Commit, push, or publish
- Send the weekly Slack picker
- Mark the refresh as complete

---

## Design Principle

Checks are separated by **who can fix them**:

| Category | What it tests | Who fixes it | Failure blocks Monday? |
|----------|---------------|--------------|------------------------|
| 1 — Auth & Permissions | Credentials, tokens, CLI access, connectors | You (re-login, refresh token, configure env) | **Yes** |
| 2 — Source Reachability | Whether external websites respond to probes | No one (wait, retry, or manual fallback) | **No** |

A Category 2 failure **never** blocks the Monday refresh because:
1. The Monday refresh discovers content via **web search MCP**, not raw HTTP fetch.
2. The refresh already handles blocked fetches gracefully — it marks them as "manually validated" or "needs manual review" per the fetch rules in `digest.md`.
3. The preflight probe (raw HTTP HEAD) tests a different access path than what the refresh actually uses.

---

## Category 1 — Auth & Permissions

These checks confirm that tools and credentials required by the Monday refresh are working. Failures here require your action before Monday.

### 1.1 Repository & Scripts

Confirm the repo exists and required scripts are present:

```
scripts/finalize-weekly-refresh.mjs
scripts/build-publish-artifacts.mjs
scripts/check-weekly-refresh-ready.mjs
scripts/send-weekly-refresh-status.mjs
scripts/check-source-access.mjs
scripts/generate-slack-weekly-draft.mjs
scripts/generate-slack-weekly-picker.mjs
scripts/prepare-media.mjs
scripts/validate-week-buckets.mjs
automation-status/weekly-refresh-status.json
```

| Status | Condition |
|--------|-----------|
| PASS | All files present |
| FAIL | Any required script missing |

### 1.2 Git Readiness

Check without changing state:

```bash
git status --short
git branch --show-current
git remote get-url origin
git ls-remote --exit-code origin HEAD
```

| Status | Condition |
|--------|-----------|
| PASS | On `main`, origin reachable, no blocking state |
| WARNING | Uncommitted changes present (may be intentional work-in-progress) |
| FAIL | Origin unreachable, or not on expected branch |

Do **not** commit or push.

### 1.3 B.Pages CLI & Auth

The Monday refresh publishes to B.Pages artifact `4de2388206` via the finalizer script. The artifact must retain URL `https://bpages.booking.com/048eM/ai-ux-newsletter`, access `booking`, and display title `AI Newsletter`.

Check CLI exists at `/Users/ymin/.bpages/bin/bpages`, then run non-destructive auth test:

```bash
BK_AUTH_SSO_TIMEOUT=600000 /Users/ymin/.bpages/bin/bpages me
BK_AUTH_SSO_TIMEOUT=600000 /Users/ymin/.bpages/bin/bpages get 4de2388206
```

If auth fails (expired token or SSO timeout), attempt **one** interactive refresh:

```bash
BK_AUTH_SSO_TIMEOUT=600000 /Users/ymin/.bpages/bin/bpages login
```

Then rerun `bpages me` and `bpages get 4de2388206`.

| Status | Condition |
|--------|-----------|
| PASS | `bpages me` returns user info and `bpages get` returns artifact `4de2388206` with access `booking` and title `AI Newsletter` |
| FAIL | CLI missing, login callback port busy, or auth still fails after one retry |

Do **not** run `bpages update`, `upload`, or `delete`.

### 1.4 Slack Readiness

The Monday refresh needs Slack for: status notifications, the weekly picker DM, and final channel posting.

Check environment variables (without printing values):

| Variable | Purpose | Required? |
|----------|---------|-----------|
| `SLACK_BOT_TOKEN` | Post messages, send DMs | Yes |
| `SLACK_REVIEWER_ID` | Monica's ID for picker DMs | Fallback: `U07UFBBSZ9D` |
| `SLACK_CHANNEL_ID` | Target channel for approved highlights | Fallback: `C03NSF0EGFQ` |
| `SLACK_PICKER_CHANNEL_ID` | Review group chat for candidate picker/status | Expected: `C0BJTN197PH` |

If Slack connector (Toolbox MCP) is available, verify read permission non-destructively by resolving the reviewer user context. Do **not** send a message.

| Status | Condition |
|--------|-----------|
| PASS | `SLACK_BOT_TOKEN` present, reviewer and channel configured |
| WARNING | Relying on hard-coded fallback for reviewer/channel instead of explicit env var |
| FAIL | `SLACK_BOT_TOKEN` missing and no Slack connector available |

### 1.5 Slack Channel Read Access

The Monday refresh reads internal Slack channels (Section D sources) via Toolbox Slack MCP to build Slack Spotlight cards. This is separate from the bot posting credential.

If Toolbox Slack MCP is available, test non-destructively:
- Resolve one priority channel from the scan order (e.g., `#ai-for-ux`)
- Confirm the connector can read channel history

| Status | Condition |
|--------|-----------|
| PASS | Connector available and can read channel |
| NOT CHECKED | No Toolbox Slack MCP in this runtime |
| FAIL | Connector present but channel read fails (permissions) |

### 1.6 Google/Drive Connector

The Monday refresh appends the digest to Google Doc `1H_Sec7iPUkGR9SyGg-iHieUNwsaS2P4PKrHVZiyn650` and may read stable reference sources (AI-UX Hub, UX AI Use Case Sharing, Claude Code Case Study).

Check only if connector tools are available:

| Status | Condition |
|--------|-----------|
| PASS | Connector available and can resolve doc metadata |
| NOT CHECKED | No Google connector in this runtime (manual access works) |
| FAIL | Connector present but permissions denied |

### 1.7 Web Search MCP

The Monday refresh uses web search MCP (`mcp__web-search__web_search`) as its **primary content discovery method**. This is the actual fetch path for external sources — more important than raw HTTP reachability.

| Status | Condition |
|--------|-----------|
| PASS | Web search MCP tool is available in this runtime |
| NOT CHECKED | Cannot determine MCP availability programmatically |
| FAIL | Web search MCP confirmed unavailable or returning errors |

### 1.8 OpenAI/Model Credential

The Monday refresh may use AI-assisted summarization. Check `OPENAI_API_KEY` presence (never print the value).

| Status | Condition |
|--------|-----------|
| PASS | Key present or model connector available |
| NOT CHECKED | No key configured (summarization uses alternative model) |
| FAIL | Key configured but connector returns auth error |

### 1.9 Refresh Status Gate

```bash
node scripts/check-weekly-refresh-ready.mjs
```

This verifies the last published state. Interpret results:

| Status | Condition |
|--------|-----------|
| PASS | Status is `published` (current or previous week — both normal) |
| WARNING | Script reports a B.Pages or publish-related error |
| PASS | Older week mismatch without B.Pages error (normal before Monday) |

Do **not** treat an older-week mismatch as an auth failure.

---

## Category 2 — External Source Reachability (Informational)

These checks probe whether external source URLs respond to lightweight HTTP requests. They are **informational only** — they detect persistent structural breakage but do not predict Monday fetch success.

### Why this category exists

| What it catches (useful) | What it cannot catch (noise) |
|--------------------------|------------------------------|
| Permanent URL changes (301/404) | Transient outages |
| New bot protection added permanently | Rate limiting on Monday |
| RSS feed format broken | Sites that block this runtime but work via web search |
| Domain moved or shut down | Temporary 503 errors |

### How Monday actually fetches these sources

The Monday refresh uses **web search MCP** as its primary discovery method:

1. **Discovery**: Web search MCP (`mcp__web-search__web_search`) — searches `site:openai.com/blog`, `site:figma.com/release-notes`, etc.
2. **Validation**: Attempts to open/fetch each URL to confirm title matches card content.
3. **Graceful degradation**: If a page blocks direct fetch after discovery, marks it as "manually validated" if search confirms the content exists (per `digest.md` fetch rules).

The preflight must use the **same discovery method** (web search MCP) to produce meaningful results.

### Sources to check

For each source, run a web search query matching how the Monday refresh discovers content. This is the aligned check — it tests the same path Monday uses.

| Source | Preflight check query | Supplemental check |
|--------|----------------------|-------------------|
| YouTube | `site:youtube.com [search terms from sources.md]` | oEmbed JSON + thumbnail HEAD (aligned — Monday uses these too) |
| Figma | `site:figma.com/blog OR site:figma.com/release-notes` | — |
| Anthropic | `site:anthropic.com/news OR site:support.claude.com release notes` | — |
| OpenAI | `site:openai.com/blog OR site:help.openai.com ChatGPT release notes` | — |
| NN/g | `site:nngroup.com/articles` | — |
| Lenny's Newsletter | `site:lennysnewsletter.com` | RSS feed parse at lennysnewsletter.com/feed (Monday checks this directly) |
| Bolt | `site:bolt.new/blog OR site:docs.bolt.new/changelog` | — |
| Google (Stitch) | `site:blog.google Stitch OR site:labs.google` | — |
| Miro | `site:miro.com/blog/ai OR site:miro.com/newsroom` | — |

### Optional structural check (secondary)

`node scripts/check-source-access.mjs` can still run as a lightweight structural canary to detect permanent URL changes (301, 404, domain moves). However:

- Its results are **secondary** to the web search check above.
- A raw HTTP failure (403, 429) does not count as a WARNING if the web search check passed for that source.
- Only escalate a structural failure if the web search check also fails (meaning the source is truly unreachable by any path).

### Severity rules

| Status | Condition |
|--------|-----------|
| PASS | Web search returns indexed results for the source |
| WARNING | Web search returns no results AND structural check also fails (source truly unreachable) |
| FAIL | Never — Category 2 cannot produce FAIL |

A source passes if web search can discover its content, regardless of whether raw HTTP fetch works.

### Escalation criteria

Escalate a source WARNING only if:
- Web search returns no results for **3+ consecutive runs** (suggests deindexing or permanent removal)
- The failure is **structural** (domain gone, feed format broken, site shut down) rather than transient
- Both the web search path and supplemental checks fail together

When escalating: note it in the recommendation line as needing a source replacement or manual check on Monday.

---

## Output Format

```
Date: YYYY-MM-DD
Run: Monday gate | Thursday early-warning
Overall: PASS | WARNING | FAIL

══════ Auth & Permissions (Category 1) ══════
Repository & scripts:   PASS | FAIL
Git readiness:          PASS | WARNING | FAIL
B.Pages:                PASS | FAIL [exact blocker]
Slack bot:              PASS | WARNING (fallback) | FAIL
Slack channel read:     PASS | NOT CHECKED | FAIL
Google/Drive:           PASS | NOT CHECKED | FAIL
Web search MCP:         PASS | NOT CHECKED | FAIL
OpenAI/model key:       PASS | NOT CHECKED | FAIL
Refresh status gate:    PASS | WARNING

══════ Source Reachability (Category 2 — informational) ══════
YouTube:      PASS | WARNING
Figma:        PASS | WARNING
Anthropic:    PASS | WARNING
OpenAI:       PASS | WARNING
NN/g:         PASS | WARNING
Lenny:        PASS | WARNING
Bolt:         PASS | WARNING
Google:       PASS | WARNING
Miro:         PASS | WARNING

══════ Recommendation ══════
[Action needed before Monday, or "No action needed — all auth checks pass."]
[If source warnings exist: "Note: [source] may need manual review on Monday."]
```

---

## Overall Status Logic

| Category 1 | Category 2 | Overall | Meaning |
|------------|------------|---------|---------|
| All PASS | Any | **PASS** | Monday refresh is clear to run |
| Any WARNING, no FAIL | Any | **WARNING** | Review before Monday but not blocking |
| Any FAIL | Any | **FAIL** | Must fix before Monday refresh |
| All PASS | New WARNING (not known-blocked) | **WARNING** | Informational — note for Monday |

**Category 2 can raise Overall to WARNING but never to FAIL.**

---

## Timeout & Staleness

- **Global timeout**: 3 minutes. If B.Pages SSO hangs or a probe times out, exit with current results and mark the hanging check as `TIMEOUT`.
- **No retries beyond one B.Pages login attempt**: if login fails, report the exact blocker and stop.
- **Staleness self-check**: if this automation hasn't reported PASS in >4 days, flag it in the recommendation line ("Preflight has not passed since [date] — investigate automation scheduling").

---

## Notification

After all checks complete, send the preflight result as a **Slack DM** to the reviewer (`U07UFBBSZ9D`) via the Slack connector (Toolbox MCP).

Format the DM as a compact summary (not the full verbose output):

**When overall is PASS:**
```
✓ Auth Preflight — [Day] [Date]
All checks passed. Monday refresh is clear to run.
```

**When overall is WARNING:**
```
⚠ Auth Preflight — [Day] [Date]
[One-line summary of what needs attention]
Auth: [items with WARNING]
Sources: [any new source warnings, or "all reachable"]
```

**When overall is FAIL:**
```
✗ Auth Preflight — [Day] [Date]
[One-line summary of what's broken]
FAIL: [exact blocker]
Action needed: [what to do]
```

If the Slack connector is unavailable or DM fails, write the result to the current Cursor task record only — do not retry or block on notification failure.

### Log to file

After each run, append a dated entry to:

```
/Users/ymin/Documents/Cursor/UX AI newslettler/digest/automation-status/preflight-log.md
```

Create the file if it does not exist. Each entry uses this format:

```markdown
## YYYY-MM-DD [Day] — [Overall status]

**Auth & Permissions:**
- Repository & scripts: [status]
- Git: [status]
- B.Pages: [status] — [detail if WARNING/FAIL]
- Slack bot: [status] — [detail if WARNING/FAIL]
- Slack channel read: [status]
- Google/Drive: [status]
- Web search MCP: [status]
- OpenAI/model key: [status]
- Refresh status gate: [status]

**Source Reachability:**
- YouTube: [status] | Figma: [status] | Anthropic: [status]
- OpenAI: [status] | NN/g: [status] | Lenny: [status]
- Bolt: [status] | Google: [status] | Miro: [status]

**Recommendation:** [action or "No action needed."]

---
```

Keep entries in reverse chronological order (newest first). This file serves as the long-term record for spotting patterns (e.g., recurring B.Pages expiry cadence, sources that degrade over time).

---

## Security Rules

- Never print tokens, refresh tokens, API keys, cookies, or full auth headers.
- Do not publish B.Pages or Slack content.
- Do not modify `index.html` or newsletter content.
- Do not mark the weekly refresh as complete.
- Do not commit or push to git.
- Slack DM is limited to the preflight result sent to the reviewer only — do not post to channels or send other messages.

---

## Relationship to Monday Refresh

```
Thursday 09:00          Monday 09:00           Monday 10:00           Monday 11:30
┌─────────────┐        ┌─────────────┐        ┌────────────────┐     ┌───────────────┐
│  Preflight  │        │  Preflight  │        │ Weekly Refresh │     │  Slack Picker │
│  (early     │───────▶│  (final     │───────▶│ (fetch, build, │────▶│  (draft, DM,  │
│   warning)  │        │   gate)     │        │  publish)      │     │   approve)    │
└─────────────┘        └─────────────┘        └────────────────┘     └───────────────┘
     │                       │                        │
     ▼                       ▼                        ▼
 Fix tokens            Confirm ready           Uses: web search MCP,
 if expired            before refresh          Slack MCP, git, B.Pages,
                                               Google Doc connector
```

This preflight validates the **tools and credentials** the refresh depends on. It does not validate **content availability** — that's the refresh's own job, and it already handles it gracefully.
