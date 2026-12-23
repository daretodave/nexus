# 92 — The UI walk sees what a person sees

> The walk that guards the GUI fails on clipped, vanished and
> overlapping content, so a broken phone screen cannot read as
> clean.

## Why

On 2026-12-23 the walk finished with 0 findings on
`cloud-token`, while the pictures from the same session's walks
showed the opposite. On a 390 px screen the Plan had no chunk
list at all, Oversight and Vault ran off the right edge, and on
a desktop the Vault cut secret names to "VERCEL_...".

`overflowOf()` in `packages/cli/scripts/walk.mjs` measures the
page's own sideways scroll. A panel that hides its overflow
never scrolls the page, so the walk could not see it.

`d0ea726` fixed those screens and gave the walk its first check of
this kind: `clippedOf()` lists controls cut off where no scroll
reaches them (28 on the old phone screens, 0 after). It still
passed seven setup steps squeezed into two columns, since
nothing there was cut. Text, vanished lists, overlap, declared
exceptions and `cli-ci` are what is left.

## Design

- Per screen, in the page: controls and text lying partly
  outside every scrollable ancestor; text cut by an ellipsis
  with no way to read the rest; a landmark present at one
  viewport and gone at the other; two text boxes that overlap.
- Each finding names the element, the screen, the viewport and
  the pixels, and its picture is cropped to the spot with a box
  drawn on it.
- Intended cuts are declared in the markup with one attribute
  that carries a reason. The walk lists them, so the list cannot
  grow unseen.
- Three widths: 390, 768 and 1280.
- `cli-ci` runs a short walk (one scenario, every route) and
  goes red on a finding. The full walk stays the loop's.
- **Smallest slice worth shipping:** the short walk in `cli-ci`
  on the check that exists, with a fixture page that must fail
  it.
- **What it will not do.** No pixel-diff against stored
  screenshots. No judgement of taste; that stays with critique.

## Acceptance

- **A1** A fixture with a grid wider than its hidden-overflow
  parent is a finding; the same grid in a scrolling parent is
  not.
- **A2** A list drawn at 1280 px and missing at 390 px is a
  finding that names the list.
- **A3** Text cut by an ellipsis is a finding unless it is
  declared or its full text is one tap away.
- **A4** `cli-ci` fails a pull request that introduces any of
  these on the short walk.
- **A5** Every declared exception is printed with its reason at
  the end of a walk.

## Open questions

- How long the short walk may take in `cli-ci` before it is cut
  to fewer routes.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **92.1** Clipped check covers any content element, not
  just interactive controls · M · closes A1 · needs —
  - A fixture with a grid wider than its hidden-overflow
    parent is a finding; the same grid in a scrolling parent
    is not.
- [ ] **92.2** A landmark drawn at one viewport and missing at
  another is a finding that names it · M · closes A2 · needs —
- [ ] **92.3** Text cut by an ellipsis with no way to read the
  rest is a finding · M · closes A3 · needs —
  - Unless declared (92.4) or its full text is one tap away.
- [ ] **92.4** A declared-exception attribute suppresses a
  matching finding from any check · S · closes A5 · needs
  92.1, 92.2, 92.3
  - The end of a walk prints every declared exception with
    its reason.
- [ ] **92.5** `cli-ci` runs the short walk and fails a pull
  request that introduces any of these findings · S · closes
  A4 · needs 92.1, 92.2, 92.3, 92.4
  - One scenario, every route, three widths (390/768/1280); a
    fixture page that must fail it.
