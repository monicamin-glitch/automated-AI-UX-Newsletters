# Amplemarket-inspired presentation design language

Reference studied: 18 November 2026. Deliverable: AI Summit newsletter slides, Version 4.

## Intent and scope

Translate the reference website's visual language into an editable, English-only, 11-slide presentation. Keep the approved Version 3 narrative, the two-presenter arrangement and the 15-minute slot. Build a new section on the existing Figma page; preserve Versions 1–3 and all collaborator feedback.

The user explicitly selected Amplemarket's broader visual style, including color and typography, rather than retaining BUI for this version. The new local tokens belong only to Version 4.

## Reference evidence

- [Amplemarket homepage](https://www.amplemarket.com/): inspected in a browser at a 1440 px viewport, including the hero and product presentation. Warm neutral surfaces support spacious, regular-weight headlines. Rounded product windows sit in pastel or softly colored settings. Small labels and compact interface details contrast with large editorial statements. Dark sections create a change of pace.
- [Official brand guidelines](https://www.amplemarket.com/brand): primary beige `#F6F5F3`, black `#111111` and white `#FFFFFF` are explicitly documented.
- [Official November 2026 brand refresh](https://www.amplemarket.com/blog/meet-the-agentic-amplemarket): describes a warmer shared product/brand palette, task-related color and expanded gradient use. This supports using color to explain responsibilities in our workflow.

These are observations, not a complete reproduction of Amplemarket's design system. The slide rules below are our adaptation. Do not insert its sales copy, performance claims, logo or Duo mascot into the newsletter presentation.

Saved visual references: [homepage hero](references/amplemarket-home-hero.png) and [product-window treatment](references/amplemarket-product-window.png). These screenshots are research references, not slide backgrounds.

## Measured website properties

Browser-computed styles on the live homepage:

| Property | Observed value |
| --- | --- |
| Main typeface | `Labil Grotesk Variable`, Arial, sans-serif |
| Hero heading | 56 px / 56 px, weight 400, tracking -2.8 px |
| Major section heading | 44 px / 48.4 px, weight 400, tracking -1.76 px |
| Introductory paragraph | 20 px / 26 px, weight 400, tracking -0.4 px |
| Main light section | `#FBFAF9` |
| Page/base neutral | `#F6F5F3` |
| Feature/result card radius | 16 px |
| Inner product-window radius | 8 px |
| Main desktop content width | 1104 px inside the 1440 px viewport |

Selected values read from the site's CSS custom properties:

| Role for this deck | Token value | Source variable suffix |
| --- | --- | --- |
| Canvas | `#FBFAF9` | `color-neutral-25` |
| Secondary surface | `#F6F5F3` | `color-neutral-50` |
| Ink / dark section | `#111111` | `color-black` |
| Secondary copy | `#494846` | `color-neutral-500` |
| Subtle divider | `#DCDBDA` | `color-neutral-100` |
| Mint / preparation | `#B7EFB2` | `color-green-200` |
| Yellow / prototype | `#FFF7A8` | `color-yellow-100` |
| Pink / feedback | `#FFD7F0` | `color-pink-100` |
| Lilac / judgment | `#E2DDFD` | `color-indigo-100` |
| Orange / small accent | `#E8400D` | `color-orange-500` |

## Typography adaptation

Labil Grotesk is not available in the connected Figma font list. Use **DM Sans Regular** and **DM Sans Medium** as an explicitly documented substitute; this is not the reference's exact font. Use **Geist Mono Regular** sparingly for chapter labels and numbered process steps.

- Cover: 80–88 px, regular, approximately 105–110% line height.
- Statement: 64–72 px, regular, approximately 110% line height.
- Slide title: 52–58 px, regular, approximately 112% line height.
- Section/card title: 30–36 px, medium.
- Body: 26–30 px, approximately 135–140% line height.
- Metadata: 18–20 px. No essential argument at metadata size.
- Use modest negative tracking for large text; relax the website's tighter tracking for projection.
- Use sentence case. Reserve uppercase for short chapter labels.

## Composition rules

Canvas: **1600 × 900**, 72 px outer margin, a consistent baseline footer and at least 32 px between unrelated groups. Layout dimensions are presentation adaptations, not measurements from the website.

1. Make one claim dominant on each slide. Support it with one visual or up to three compact examples.
2. Alternate compositions: centered editorial hero, three evidence cards, oversized demo, process overview, metric spotlight, paired comparison and dark quality chapter.
3. Use warm white as the default. Color belongs to a meaningful region, stage or evidence type rather than a decorative stripe on every element.
4. Frame future screenshots as product windows: rounded corners, a compact top bar and a clearly labeled editable image area. Keep screenshot labels separate from audience-facing copy where practical.
5. Prefer solid pastel surfaces. Use a restrained, editable pastel gradient only behind the cover's product motif or a major media area. Avoid low-contrast text over gradients.
6. Use dark backgrounds for review/quality and Q&A. This gives those moments weight and interrupts a sequence of pale slides.
7. Create repeated media windows and process steps as reusable local components. Keep their main components in the Version 4 working area.

## Slide-by-slide translation

| Slide | Narrative retained | Version 4 visual treatment |
| --- | --- | --- |
| 01 | Newsletter for UX; building with AI; velocity purpose | Centered two-line headline, warm canvas, pastel product motif, small presenter line |
| 02 | Scattered sources, relevance gap, internal overload | Three softly colored evidence columns with screenshot placeholders |
| 03 | Focused product demo tied to the pain points | Large rounded demo window plus concise reader-journey callouts |
| 04 | Idea → prototype → real use → prioritize → iterate | A spacious horizontal process, differentiated AI and human responsibilities |
| 05 | First feasibility prototype in about two hours | Oversized numeral on pale yellow, paired first/later-version windows |
| 06 | User feedback explains the changes | One explicit feedback placeholder and three product evidence panels |
| 07 | AI preparation, human judgment, validation | Dark chapter; five-stage editorial flow; separate review and checking explanations |
| 08 | Architecture and flexible two-person operation | A modular diagram, shared-context layer and a real-handoff evidence placeholder |
| 09 | Working capabilities versus impact to validate | Balanced today/next panels; reader and maintainer measurement |
| 10 | Reusable approach and invitation to every role | Large closing statement, three short takeaways and a learning/example placeholder |
| 11 | Q&A, contacts, newsletter access | Dark, oversized Q&A, light QR placeholder and short link |

## Content and evidence boundaries

- The two-hour figure describes the first feasibility prototype, not the complete product or proof of user value.
- Early UXer feedback is described in the collaborator notes, but its exact quote, date and matching before/after evidence remain placeholders.
- The formal Slack highlights flow includes human selection and preview approval. Website publication has a separate validation path.
- The historical Week 45 omission is a concrete example of why checks matter; do not imply coverage is permanently solved.
- Reader time savings and maintainer effort reduction remain hypotheses until measured. Clicks alone do not prove usefulness.
- Keep 12 minutes of main content, 2 minutes of Q&A and 1 minute of buffer. Speaker A covers 01–05; Speaker B covers 06–10.

## Completion checks

- All 11 slides, notes, diagrams and guide content are editable and in English.
- Media and evidence placeholders remain honest and easy to replace.
- Local Version 4 colors use named Figma variables; text uses named local styles.
- Check font availability, text clipping, parent bounds and composition screenshots.
- Compare before/after fingerprints of all previous draft sections.
- Add the finished Figma section link and check results below.

## Delivered artifact

[Open Version 4 in Figma](https://www.figma.com/design/jNkK709wQIg78U6VnOufqa?node-id=82-67).

- Location: the same `codex draft structure` page, to the right of Version 3.
- 11 slides, 11 speaker-note frames, 13 media placeholders, and one local component/style guide.
- 254 editable text layers; named local text styles and color-variable bindings.
- No missing fonts, Chinese text, parent-bound overflow or text contrast failures in the final inspection. The contrast check compares text with its nearest solid background; full-section screenshots were also reviewed visually.
- Versions 1–3 matched their pre-edit fingerprints, including their canvas feedback.
- Actual screenshots, recordings, feedback quotations, presenter details and the QR/link still need to be inserted.
