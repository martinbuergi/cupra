---
name: push-to-mycupra-app
description: "Push a CUPRA Tribe page (/en/tribe/<item>, block `tribe-event`) to the My CUPRA app channel. Builds one structured-content record that follows the existing `cupra-tribe-item` schema, in exactly the shape of the records under /omnichannel/app/tribe, saves it in the channel folder (default /omnichannel/app/tribe), then registers the page → record link via the omni-link skill. Use for 'push this Tribe page to the app', 'create / update / re-sync the app's Tribe item from a page', 'push all Tribe items to the app'."
status: approved
license: Apache-2.0
---

# Push to the My CUPRA app

Copy a Tribe experience page into one structured-content record for the **mycupra-app** channel (the Tribe tab of the My CUPRA app).

- Read the page's `tribe-event` block and its section's Section Metadata (`Tone`), plus the `tribe-cards` block of `/en/tribe` for the item's position. Ignore every other block.
- Never edit a page or the schema. The only file you write is the output record; the link is registered by the omni-link skill.
- Never invent content. Leave out a field the page does not support.
- Do not preview or publish the output.

| What | Where |
| --- | --- |
| Schema | `/.da/forms/schemas/cupra-tribe-item.html` (existing; do not create `channel-mycupra-app`) |
| Output | `<folder>/<item-slug>.html`. `<item-slug>` is the **last** segment of the page path, e.g. `/en/tribe/rooftop-live-session` → `<folder>/rooftop-live-session.html`. `<folder>` is the folder named in the request ("Save it in the folder …"); when updating, overwrite the exact path the request names ("It overwrites …"); otherwise `/omnichannel/app/tribe` |
| Tribe list (for `order`) | `/en/tribe` (`/en/tribe/index`), block `tribe-cards` |
| Reference records | `/omnichannel/app/tribe/*.html`: the output must have exactly their shape |
| Link | via the `omni-link` skill |
| Governance rules | Active rules whose ID ends in `mycupra-app-output` or that name the My CUPRA app channel |

**The Tribe list itself** (`/en/tribe`): it is not an item. Run this skill once for every item page linked from its `tribe-cards` block, in card order, and give one summary at the end.

## 1. Read

1. `content_read` the schema. The JSON Schema is inside the `<code>` element; the record's fields are under `properties.data.properties`, required fields in `properties.data.required` (`title`, `kind`).
2. `content_read` the source page (default: the current page).
3. Find the block `div.tribe-event`. If there is none, stop and ask for a Tribe item page.
4. Find the `section-metadata` block in the same section as `tribe-event` (if any) and its `Tone` row.
5. `content_read` `/en/tribe/index` and find the block `div.tribe-cards`.

## 2. Map

The `tribe-event` block holds authored content, not a key | value table. Read all its cells in order as one stream of elements and find each field **by element type and heading**, never by row or cell position (authors may split the content over one or more cells).

Example (one row, two cells):

```html
<div class="tribe-event"><div>
  <div><p><a href="/en/tribe">All Tribe experiences</a></p><p>Event</p><h1>Rooftop live session</h1><p>An evening of …</p></div>
  <div><ul><li><strong>When</strong> Fri 16 Jan · 20:00–23:00</li><li><strong>Where</strong> …</li><li><strong>Cost</strong> 400 points</li></ul>
    <h2>What’s included</h2><ul><li>…</li></ul>
    <h2>Good to know</h2><p>…</p>
    <p><strong><a href="…">Book a place in the app</a></strong></p><p><em><a href="/en/tribe">See all experiences</a></em></p></div>
</div></div>
<div class="section-metadata"><div><div><p>Tone</p></div><div><p>#6b4a8a</p></div></div></div>
```

| Field | Where on the page | Rule |
| --- | --- | --- |
| `kind` | the `p` before the `h1` that is not just a link (the back link is) | text, e.g. `Event` |
| `title` | the `h1` | text |
| `when` | facts list: the `ul` whose items each start with `<strong>`; the item labelled `When` | the text after the `strong` label, trimmed |
| `cost` | facts item `Cost` (or `Points`) | a whole number: `Free` → `0`; otherwise the digits only (`400 points` → `400`, `1,200 points` → `1200`) |
| `tone` | Section Metadata `Tone` of the block's section | text, lowercase, e.g. `#6b4a8a`. When missing, the colour of the kind: Event `#6b4a8a`, Sport `#2f7f7a`, Draw `#b2764d`, Drive `#8a3a3a`, Reward `#3a5a8a` |
| `order` | — | position (1, 2, …) of the card in `tribe-cards` on `/en/tribe` whose link points to this page (compare paths without a trailing slash). Leave it out when no card links to the page |
| `where` | facts item `Where` | text after the label |
| `summary` | the `p` elements after the `h1` and before the facts list or the first `h2`, excluding links-only paragraphs (buttons) | text; several paragraphs joined with one space |
| `includes` | the `ul` under the `h2` "What’s included" (or "Included"; match `'` and `’`) | one entry per `li`, in order |
| `notes` | the `p` elements under the `h2` "Good to know", excluding links-only paragraphs (buttons) | text |

- Labels and headings match case-insensitively, whitespace normalised; ignore other headings and their content.
- A links-only paragraph is a `p` whose only content is one `a` (optionally wrapped in `strong` or `em`); those are the back link and the buttons, never a field.
- Copy text as written: keep `·`, `–`, capitals and punctuation. Do not rewrite, shorten or translate. Normalise whitespace (trim, single spaces).
- Do not take the page's metadata title (`… | CUPRA Tribe`) or the description; the `h1` and the summary paragraph are the source.
- The source block name for the link is `tribe-event`.

**Checks.** If one fails, stop, show it and ask the user. Do not fix the value yourself.

- `title` and `kind` are filled.
- `kind` is one of `Event`, `Sport`, `Draw`, `Drive`, `Reward`.
- `cost` and `order` are whole numbers, `cost` ≥ 0.
- `tone` matches `^#[0-9a-f]{6}$`.
- Lengths: `title` and `when` ≤ 60, `where` ≤ 80, `summary` and `notes` ≤ 300, each `includes` entry ≤ 80.

## 3. Governance

Always run this step.

1. Use the **brand governance** skill to get the brand's governance rules (brand voice / writing-style guidelines), including **Manual** rules; the list of automated checks is not enough.
2. Keep the Active rules for this channel only: ID ending in `mycupra-app-output`, or a name or text that names the My CUPRA app channel. The record must read exactly like the Tribe page, so Global rules (already applied on the page) are not applied again here.
3. Apply them to plain text values only (`title`, `when`, `where`, `summary`, `includes` entries, `notes`). Never change `kind`, `cost`, `tone`, `order`, the number or order of `includes`, and never add or remove fields.
4. Keep the list of applied rule IDs, or `none`. With `none`, list in the summary the Active rule IDs you received.

If the brand governance skill is not available, stop and ask the user to connect it.

## 4. Build the record

Write exactly this shape. It is the shape of the reference records under `/omnichannel/app/tribe`; the `cupra-tribe-item` block must come out identical to them for the same page.

```html
<body>
  <header></header>
  <main><div><div class="da-form"><div><div><h3>x-schema-name</h3></div><div><p>cupra-tribe-item</p></div></div><div><div><h3>title</h3></div><div><p>{title}</p></div></div><div><div><h3>sourcePage</h3></div><div><p>{page path, e.g. /en/tribe/rooftop-live-session}</p></div></div><div><div><h3>sourceBlock</h3></div><div><p>tribe-event</p></div></div><div><div><h3>channel</h3></div><div><p>mycupra-app</p></div></div><div><div><h3>governanceRules</h3></div><div><p>{rule IDs, comma-separated, or none}</p></div></div></div><div class="cupra-tribe-item"><div><div><h3>kind</h3></div><div><p>{kind}</p></div></div><div><div><h3>title</h3></div><div><p>{title}</p></div></div><div><div><h3>when</h3></div><div><p>{when}</p></div></div><div><div><h3>cost</h3></div><div><p>{cost}</p></div></div><div><div><h3>tone</h3></div><div><p>{tone}</p></div></div><div><div><h3>order</h3></div><div><p>{order}</p></div></div><div><div><h3>where</h3></div><div><p>{where}</p></div></div><div><div><h3>summary</h3></div><div><p>{summary}</p></div></div><div><div><h3>includes</h3></div><div><ul><li>{entry}</li><li>{entry}</li></ul></div></div><div><div><h3>notes</h3></div><div><p>{notes}</p></div></div></div></div></main>
  <footer></footer>
</body>
```

- Row order in `cupra-tribe-item` is always `kind, title, when, cost, tone, order, where, summary, includes, notes` (as in the reference records, not the schema order). Leave out the row of an empty field; keep the others in this order.
- `da-form` rows in this order: `x-schema-name`, `title` (same value as in `cupra-tribe-item`), `sourcePage`, `sourceBlock`, `channel`, `governanceRules`. The last four are how the Omnichannel app finds the record and its source; the app and SC Studio don't show them.
- No `order` row in `da-form`: the record's `order` field is the item position, and the single `sourceBlock` names the source block.
- Write the record on one line inside `<main>`, with no whitespace between tags. A text or number value is `<p>…</p>`; `includes` is a `<ul>` with one `<li>` per entry. Escape `&`, `<` and `>`.

## 5. Save

Save right away. Do not ask for confirmation.

1. `content_create` the output path, or `content_update` it if it exists. The same page always overwrites the same record.
2. `content_read` it and check that `x-schema-name`, `sourcePage` and every value you wrote are there.

## 6. Link

Use the **omni-link** skill with operation `link`:

| Input | Value |
| --- | --- |
| `target` | the output path, e.g. `/omnichannel/app/tribe/rooftop-live-session.html` |
| `channel` | `mycupra-app` |
| `schema` | `cupra-tribe-item` |
| `source` | the page path with `.html`, e.g. `/en/tribe/rooftop-live-session.html` |
| `sourceBlocks` | `tribe-event` |

Do not write `/.da/omni/links.json` yourself. If omni-link is not available or fails, still finish and say in the summary that the user should press **Link** in the Omnichannel app.

## 7. Summary

Short: where it was saved (`https://da.live/form#/martinbuergi/cupra<folder>/<item-slug>`), the fields filled, which rules were applied and what they changed (field: before → after), and whether the link was registered. Changes in the app need a preview (SC Studio, `?tier=preview`) or a publish of the record; this skill does neither.

## When to ask

Only when the skill cannot decide on its own: no `tribe-event` block, a failed check, or the brand governance skill is not available.

## Update from source

When the page changes, run the skill again. It reads the page fresh and overwrites the same record; the link step refreshes the link, so the Omnichannel app shows **Up to date** again.
