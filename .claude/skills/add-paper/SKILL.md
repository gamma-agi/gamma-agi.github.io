---
name: add-paper
description: Add or update a paper, model, dataset or benchmark on the GAMMA Lab site (gamma-agi.github.io). Use for any new paper, preprint, acceptance, release, or Hugging Face repo, so every section that lists papers stays in sync. Read before editing index.html or research.html.
---

# Adding a paper to gamma-agi.github.io

The site is static HTML on GitHub Pages (legacy branch build from `main`, `/`).
Pushing to `main` deploys in about a minute. There is no build step.

A paper can appear in up to **seven places**. Go through the checklist every time
and skip only the items that do not apply. Order is always **newest first**.

## 0. Gather first

| Field | Example |
|---|---|
| Full title | DuplexWorld-Omni: Live Benchmarking of Full-Duplex Audio-Visual Agents on Everyday Tasks |
| Short name | DuplexWorld-Omni |
| Full author list | Aryan Vijay Bhosale, Kaousheik Jayakumar, … |
| Short authors (card) | `Bhosale, Jayakumar et al.` (first two surnames + et al.) |
| Venue | `Preprint`, or e.g. `NeurIPS 2026` |
| arXiv / project / code / dataset / model links | check each one returns 200 |
| Theme (research filter) | one of `audio-llm` `benchmarks` `audio-text` `ssl` `speech` `data` `domain` `multimodal` |
| 2–3 tags | `Benchmarks`, `Audio-Visual` |
| Abstract (1 paragraph, our own wording) | |
| Logo (optional) | `assets/model_logos/<snake_case>.png`, small, transparent |
| Hugging Face repos (optional) | `models/<org>/<name>`, `datasets/<org>/<name>` |

Use the HF org `CentificResearchLab` (not the old `CentificAIResearch`).

## 1. research.html: paper row (always)

Insert a `paper-row-wrap` block at the **top** of `<div class="papers-list">`,
right after the `papers-empty` div. Copy an existing row and change:

- `data-theme`, `data-venue` (`preprint` or the bare venue like `NeurIPS`, matching a filter pill), `data-year`
- venue badge. A preprint uses the muted style:
  `<span class="venue-badge" style="background:transparent;border-color:var(--border2);color:var(--t3);">Preprint</span>`;
  an accepted paper uses a plain `<span class="venue-badge">NeurIPS 2026</span>`
- title (with the optional logo `<img>` copied from another row), full authors, tags
- abstract and `paper-links` (arXiv, Project, Code, Dataset, Model, in that order; omit missing ones)
- a `<!-- ── Name ─── -->` comment above the block

If the venue is new, also add a `filter-pill` button under the Venue row.

## 2. index.html: Latest Papers carousel (new or recent papers)

The `#paper-marquee` track holds the card list **three times** (set 1, set 2, set 3).
Add the same `paper-card paper-marquee-card` `<a>` at the start of **all three
sets**. Sets 2 and 3 carry `aria-hidden="true"`; set 1 does not. Check that
`grep -c "<arxiv id>" index.html` goes up by 3. Keep about 10 cards per set:
when adding one, drop the oldest from all three sets.

## 3. index.html: top panel (hero pills), for a released model, dataset or benchmark

`.hero-pill-row` → "Open Models" or "Datasets". Add a `resource-pill` at the
front of the right list. Link the project page, or HF if there is no page.
Every tile starts with a logo `<img class="pill-logo" src="assets/model_logos/<name>.webp" alt="" width="32" height="32" loading="lazy" decoding="async">` placed before `pill-name`.
Make the logo a WebP of at most 128px on its longest side, trimmed to the artwork with no white box (PIL: knock out the background, crop to the alpha bbox, `thumbnail((128,128))`, save as WEBP).
If the project has no logo, use `assets/model_logos/gamma_lab.webp` with the extra class `pill-logo--lab`.
All tiles share one 5-column grid (`hero-pill-list--wide`), so they are the same width. The hero and the tiles must still fit above the fold at 1440×780 and 1366×650; check this before pushing.
Use the full model name in `pill-name` (e.g. "Audio Flamingo 3", not "AF3").
`pill-desc` is a one-line description of at most about 45 characters (e.g. "Text+video-to-music generation model").
Longer text is cut off with "…", because both lists use `hero-pill-list--wide`.
If it has Hugging Face repos, add them as `data-hf` (see step 7).

## 4. index.html: Updates → Releases timeline (new release or preprint)

Add a `timeline-item` at the top of the "Releases" column with
`<span class="timeline-date">Mon YYYY</span>`, a one-sentence summary, the
optional logo, the arXiv link, and `Project page ↗`.
Write it as `<Name> released: a ...` with a colon after "released". Use no em dashes or semicolons anywhere in Releases.

## 5. index.html: Updates → Conference Acceptances (only on acceptance)

Bump the count in the matching `<strong>N</strong> papers accepted at …` line,
or add a new `accept-item` at the top. Then also:
- change the venue badge in the research row (step 1), its `data-venue`, and the
  carousel card in all three sets (step 2).

## 6. index.html: Research Areas (flagship work only)

`.area-papers` lists short names for each area (`research.html?theme=…`).
Put the new name first in its theme's list. Keep at most about 6 names.

## 7. Hugging Face download counts (automatic once tagged)

The pills show all-time HF downloads. To track a pill, add
`data-hf="models/org/a datasets/org/b"` to it (space-separated; the counts are summed).
`.github/workflows/hf-downloads.yml` runs `scripts/update_hf_downloads.py`
daily at 06:17 UTC. It reads every `data-hf` in index.html and commits
`data/hf-downloads.json`. `js/downloads.js` renders the badge; a total of 0 is hidden.
After tagging, run `python3 scripts/update_hf_downloads.py` locally so the new
count ships with your commit. Check a count with
`https://huggingface.co/api/datasets/<org>/<name>?expand[]=downloadsAllTime`.

## 8. Cache-busting

If you change `css/style.css` or a JS file, bump its `?v=YYYYMMDD` in every page
that loads it, or returning visitors see stale styles.

## 9. Verify and ship

```bash
python3 -m http.server 8765      # check http://localhost:8765/ and /research.html
grep -c "<arxiv id>" index.html research.html   # expect 3+ in index (carousel), 1 in research
git pull --ff-only && git add -A && git commit -m "Add <Name>" && git push
gh api repos/gamma-agi/gamma-agi.github.io/pages/builds/latest --jq .status   # "built"
curl -s https://gamma-agi.github.io/research.html | grep -c "<arxiv id>"
```

Commit messages are at most 5 words with no body and no co-author trailer.
Pull before editing: other lab members push to `main` directly.
