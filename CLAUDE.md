# Working notes for Claude Code

Read `README.md` first for what this project is and how it is structured.
This file is the working rules.

---

## Hard rules

**Browser storage (`localStorage`, `sessionStorage`) is allowed, approved by Dev.** Wrap every
read and write in `try`/`catch`, and make the page work without it: private browsing and some
school devices block it. Remember that school iPads are often shared, so anything stored is
visible to the next student on that device. State that must follow a student between devices
still lives in the URL (`?code=...`) or in D1 via the Worker.

**Never commit the admin key.** `ADMIN_KEY` is a Cloudflare secret read via `env.ADMIN_KEY`.
If you see a key literal appearing anywhere in a committed file, that is a bug — flag it.

**Never reword an existing checklist item without saying so.** Item IDs are hashed from the
item's text. Rewording detaches every student's saved progress for that item and any teacher
note attached to it. If a rewording is genuinely needed, say plainly that saved data will be
lost for that item and let Dev decide.

**Do not add a build step.** No npm, no bundler, no framework. Plain HTML, CSS and vanilla JS,
served straight from GitHub Pages. If a task seems to need React or a build pipeline, say so
and explain the trade rather than introducing one.
Exception, approved by Dev: `lesson-experience-app/` is a React + Vite app built into
`lesson-experience/app/`. See its README before editing.

**Do not edit files in `examples/`.** They are real student portfolios.

**Links are clean URLs (Dev, Dec 2026).** Write `href="criterion-a"`, not
`criterion-a.html`, and `href="myp3/"` or `href="./"`, not `index.html`. GitHub Pages serves
`criterion-a.html` for `/criterion-a`; the old `.html` addresses still work. Preview with
`py -3 design/serve.py 5500`, which does the same lookup. Code that tests a page's name must
accept both forms (`/criterion-[a-d](\.html)?([?#]|$)/`).

---

## House style — CSS

The site uses the **Blue Glass** look. Its single source is `assets/glass.css`, linked as the
**last** element in `<head>` on every page so it wins over the page's own `<style>`. New pages
link it the same way (`node design/link-glass.js` adds it to any page that lacks it). The Figma
handoff it was built from is in `design/figma-export/`; the plan is `design/BUILD-BRIEF.md`.
Quizzes, worksheets and teacher screens also link `assets/glass-tools.css` straight after
it (section list at the top of that file).
Exception: pages built with their own class names (`myp1-2/criterion-d-fa-quiz.html`,
`myp1-2/criterion-d-fa4-sensors.html`, `myp4-5/fa4-evaluative-statements.html` and the timetable
`tt-*.html`) do not link `glass.css`, because its `.topbar`, `.card`, `.q` and `.pill` rules would
collide with theirs. Each ends its `<head>` with a "Blue glass skin" `<style>` that points the
page's own colour variables at the token values and sets the fonts and corners. Their scripts
are untouched.

Tokens, light / dark (dark applies under `:root.dark`):

```
--myp-bg       #F5F8FF / #0B1220   page background
--myp-surface  #FFFFFF / #182538   cards, dialogs
--myp-text     #111111 / #F4F7FF   body text
--myp-muted    #515D70 / #B5C3D8   secondary text
--myp-accent   #2862AE / #92C5FF   brand blue: the MYP mark, eyebrows, labels, bullets, bands
--myp-border   #BACEE9 / #395474   borders
--myp-tint     #E8F1FF / #203955   chips, selected tabs, secondary buttons, soft fills
--myp-body     #344054 / #D3DCEA   body text: descriptions, instructions, longer reading
--myp-disabled-bg / -text   #EEF2F7 + #78869B / #1E2A3B + #8391A6
--myp-ok       #236B50 / #8BE3B5   success: saved, completed, addressed
--myp-warn     #8A5B12 / #F2D37A   warning: needs attention
--myp-error    #B42318 / #FDA29B   error: invalid input, failed action
```

Blue is the interaction colour: everything a student can click, and what is selected. Dev
switched it from berry to blue on 2 Dec 2026, so it matches the brand blue.

```
--myp-interaction        #2862AE / #92C5FF   links, nav, year tabs, actions, primary button fill,
                                             checklist ticks, focus rings, interactive icons
--myp-interaction-hover  #1D4D8A / #C4E0FF   hover and pressed (--myp-hover is the old name for it)
--myp-interaction-tint   #E8F1FF / #203955   selected tab fill, secondary button fill, the pill
--myp-on-interaction     #FFFFFF / #0B1220   label on a primary button
```

Never use #2862AE in dark mode: use the dark value #92C5FF, which reads on the dark surfaces.
Success, warning, error, status chips, criterion colours and `--dev` are unchanged.

How Dev's colour table is applied (`glass.css` section 11):

- Page and section headings `--myp-text` (#111). Reading text `--myp-body`. Captions and
  metadata `--myp-muted`.
- Links, navigation, card actions and clickable headings (a card's title when the whole card
  is a link, anything that opens or closes) are `--myp-interaction` and **bold**.
- Selected tabs: `--myp-interaction-tint` fill with bold blue text and a blue edge.
- Primary button: blue fill, white bold label (dark mode: light-blue fill, dark label).
  Secondary button: blue tint fill, blue text. Both go `--myp-interaction-hover` on hover and
  press.
- Keyboard focus is a solid 2px blue outline. Disabled controls use the disabled pair.
- Headings, reading text and the A to D overview on Home stay neutral.
- Fluid background: #FFFFFF, #DCEBFF and #A9D0FF fields. Grid: blue at 6%.

The old names still work and are remapped in `glass.css`: `--ink` → text, `--paper` → bg,
`--card` → surface, `--rule` → border, `--slate` → muted, `--amber` → accent. `--moss` stays
success / progress, `--clay` stays warnings and "what is missing", `--dev` stays teacher-only.
Criterion colours `--a` teal, `--b` gold, `--c` green, `--d` red are unchanged.

Glass (`glass.css` section 17): the page reads as frosted glass over the moving fields. Header,
tools bar and panels are 84% (dark 82%), cards 76% (dark 70%), dialogs and long reading panels
94%. Each has a 1px border, a faint top highlight and the soft shadow. Blur is
`var(--myp-glass-filter)`: 20px + saturate(140%) on large screens; 11px on small or touch
screens, and there only on the header, tools bar, dialogs and Home cards. Cards inside a panel
are translucent but not blurred themselves. Never blur more than about a dozen large layers.

Selector groups (year tabs, MYP / DP, strand tabs, filter chips, segmented controls, the
lesson app tabs) get a gliding pill from `assets/glide.js`, linked after `theme.js`. Mark a new
group `data-glide`; the selected item is the child with `.on`, `.active`, `aria-pressed="true"`
or `aria-current`. The page's own script still decides what is selected.

Typeface (Dev, 3 Dec 2026): **Times New Roman** for everything, headings, body, eyebrows, micro
labels and codes included. It is a system font, so nothing is loaded for it; the stack is
`"Times New Roman",Times,"Liberation Serif","Nimbus Roman",serif` (`--myp-font-display`,
`--myp-font-body` and `--myp-font-mono` in `glass.css` all hold it). Pages that set fonts
themselves (the FA skins, the timetable, the Research Planner and Product Analysis) use the
same stack. Work Sans, IBM Plex Mono and Fraunces are retired; the Google Fonts links in page
heads are now unused.

Corner radii: 24px on panels and dialogs, 16px on cards and buttons, 12px on fields and
checklist rows, pill (999px) on chips and progress bars.

The MYP 3 Brief Builder and its Task Sheet also link `assets/worksheet.css`, just before
`glass.css`; its classes start with `ws-`. (The MYP 1–2 copies use `glass-tools.css` instead.)
The four `lesson-experience/*.html` logs link `assets/lesson-log.css` after `glass.css`. Worksheets with a "Save my copy (.html)" button
(Research Planner, Product Analysis) keep their CSS inline instead, written on the tokens with a
light fallback (`var(--myp-surface,#FFFFFF)`), because the downloaded copy cannot reach `assets/`.

Icons: Lucide outline SVGs in `assets/icons/`, 20–24px, stroke 1.8, always beside a text label.
See `assets/icons/README.md`.

Colour theme (Dev, Dec 2026): every page starts light; the system dark setting is ignored.
The head script reads only `?theme=dark|light`, which `theme.js` adds to links so a choice
carries between pages. The control is one switch (`.myp-theme-switch`, `data-theme-toggle`,
`role="switch"`): its knob carries a sun on the left (light) or a moon on the right (dark) and
slides across, an approved exception to the text-label rule (the switch is labelled "Dark
mode" for screen readers). Exception: `myp1-2/criterion-d-fa-quiz.html` keeps its own theme
script, which still follows the system setting.

`color-mix()` needs an `rgba()` fallback (iOS 16.1 and older). Pair `backdrop-filter` and
`mask-image` with their `-webkit-` versions.

**Motion must sit inside `@media (prefers-reduced-motion: no-preference)`.** Animate only
`transform` and `opacity`. Nothing longer than ~600ms. Scroll reveals must fail *visible* —
if JS or IntersectionObserver is unavailable, content shows immediately rather than staying
hidden.

Exceptions, approved by Dev (`glass.css` sections 16 and 17). Nothing else may break the rule:

- The fluid background loop runs 19 s, 23 s and 27 s and animates `border-radius`.
- The theme crossfade transitions colours (300–400 ms).
- Links fade their colour over 200 ms.
- The keyboard focus outline eases in over 160 ms.
- The selection pill transitions `width` as well as `transform` (it is absolutely positioned,
  so nothing reflows).
- Page changes use cross-document view transitions (`glass.css` section 17, 380 ms): the old
  page fades, the new one rises in, the header (`myp-header`) stays put, and the criterion
  letter tile clicked on a year page flies to the A to D pill (`theme.js` names it on
  `pageswap`). The browser animates snapshots, not the live page. Keep `view-transition-name`
  values unique on a page, or the browser skips the whole transition.

- Small icons (24–32px) may morph their shape and draw their stroke, 500 ms or less (Dev,
  Dec 2026). This is `assets/motion.js` on GSAP MorphSVG and DrawSVG, self-hosted in
  `assets/vendor/gsap/` (GSAP 3.13, free standard licence). It does the sun / moon morph in the theme switch, the
  checklist tick drawing itself, and a strand step's number turning into a check once every
  item for that step is ticked. `theme.js` loads GSAP and `motion.js` when the page is idle;
  it skips them under reduced motion and on any page whose file name has "fa" as a word, so
  FA pages never get them. Do not add a `<script>` tag for GSAP to a page.
  When a student's tick completes a strand, its check in the sidebar draws itself the same way
  (`motion.js` section 6); `strand.js` swaps the numeral for the check and fills the bar on the
  progress card, so the end state shows without GSAP too.

- The reading line on the step strip follows the scrollbar (Dev, Dec 2026): a 3px line along the
  foot of the strip fills as the steps scroll past (`strand.css` section 11, CSS scroll-driven
  animation on `transform`). It has no duration because the scrollbar drives it. Browsers
  without scroll-driven animation show no line.

- The design cycle on Home plays A to D on its own (Dev, Dec 2026): the year-page ring
  (`.myp-hcyc`, `glass.css` section 18) steps every 2.6 s while it is on screen, and its big
  letter morphs into the next (GSAP MorphSVG, 500 ms, `cycle.js` part 2). It is larger than an
  icon, which is why it is listed here. Hover or focus pauses it, a click on A to D stops it, and
  under reduced motion it never plays. The letters are Tinos Bold outlines (Apache 2.0, shaped
  like Times New Roman) stored in `cycle.js`; without GSAP the letter just swaps.

Annotated worked examples (`strand.css` section 12): on screens 1200px and wider, a worked
example `.dblock` whose `.dnote` notes all come after its text is split by `strand.js` into the
text (`.sw-ann__text`) and a notes column (`.sw-ann__notes`) that sticks beside it while you read.
The example in the middle of the window is `.is-reading`; the notes of the others fade to 45%.
Blocks with tables, mind maps or notes between paragraphs stay as written, and so does
everything below 1200px.

Design cycle on the year pages (`myp1-2/`, `myp3/`, `myp4-5/`; `glass.css` section 18, Dev, Dec
2026): a thin grey ring with one thick royal-blue arc (`#0B2A9B`, dark `#92C5FF`, approved by Dev
for this block) and a large letter. On screens 900px wide and 600px tall or more,
`assets/cycle.js` (linked before `theme.js`) pins it while you scroll and steps A, B, C, D; the
arc turns a quarter each step (transform, 500 ms). Clicking the circle opens the criterion
showing (its letters are links with `tabindex="-1"`; keyboard and screen-reader users have the
"Open Criterion" link and the A to D buttons). A criterion with no page yet has a `<span>` letter
instead of a link and a `.myp-cyc__soon` "Coming" line instead of the link; when its page goes
live, swap both. Extra links for a step (the MYP 1 & 2 FAs under D) go in `ul.myp-cyc__more`.
Below that size, or without JS, it is a plain list of four. Home uses the same ring in its
hero, playing on its own (see the motion exceptions). The Figma source is "Design cycle ·
pinned scroll" on page 03 of the Blue glass file.

"Your resources" on the year pages is a bento grid (`glass.css` section 19, Dev, Dec 2026; Figma
"Your resources · bento grid" on page 03): `ul.myp-bento` of `a.myp-tile` cards, one column on
phones, two from 700px, four from 1100px. The units tile is `--feature` (2 x 2), a cell marked
`myp-bento__cell--tall` takes two rows and `--wide` two columns. Pick the mix so each page fills
whole rows: count a feature as 4 cells, tall and wide as 2, the rest as 1, and make it 12. The
teacher tile is `myp-tile--dev` and a resource not published yet is a `div.myp-tile--off` with
"Coming".

The checklist box is drawn by `glass.css` (`.ck input`, `appearance:none`, tick as a CSS
background), so it works without JS and in forced-colours mode falls back to the native box.

Strand steps slide with FLIP (`strand.js`, `glide()`): measure, change, then animate
`transform` back to zero with the Web Animations API, 360 ms. Use the same helper for any new
"things move when one opens" motion rather than animating `height`.

On strand pages the step strip (01 to 04) is sticky (Dev, Dec 2026). Once it reaches the header,
the header slides up and the strip docks at the top of the window; `--sw-dock` holds where sticky
things stop. With a mouse the header comes back while the pointer is at the top edge of the
window, like an auto-hidden taskbar; on touch it comes back when you scroll up. Clicking a step
number scrolls with an eased glide (`easeScroll()`, 320–600 ms) that lands the step just below
the strip. Scrolling moves the strip's pill too: it marks the last step whose top has passed
just under the strip (`spy()` in `strand.js`). On phones the header is not sticky, so the strip
docks at the very top.

Under `prefers-reduced-motion: reduce` the background is still, nothing enters or lifts, and the
pill jumps.

Strand workspace pilot (`myp4-5/strand-pilot.html`, `design/BUILD-BRIEF.md` step 10): its layout
CSS is `assets/strand.css`, linked after `glass.css` on that page only; classes start with `sw-`.
The page is flat: white cards with a 1px border, no moving backdrop and no blur. Exception,
approved by Dev, for this page only: "Open writing template" is a blue (`--myp-accent`) button.
Everything else that can be clicked or is selected uses the same blue.

Every criterion page now uses the same workspace, built at load time by `assets/strand.js` from
the page's own markup (Dev, Dec 2026). A page opts in with `data-sw-crits="a b c d"` on `<body>`
(the criteria that have a page in that folder), `strand.css` after `glass.css`, then
`<link rel="expect" href="#sw-parsed" blocking="render">` (Chrome holds the first frame until the
page is fully read, so the workspace is built before it shows and page changes glide instead of
popping), and `<script src="../assets/strand.js">` after `theme.js` and before `glide.js`. The script only
moves and labels existing elements: the objective becomes the strand title, `.flow` becomes the
step strip, each `article.step` becomes an accordion row, `.ctbox` and the open step's `.ex` go
in the right rail. It never touches `.ck` labels, so checklist IDs do not change.
Embedded sample PDFs are `<object data="...pdf">` with only the `.pdffail` text inside: no
fallback `<iframe>`, because an iframe downloads its PDF even inside a hidden strand. Slides and
Figma embeds are `<iframe loading="lazy">`; `strand.js` holds back their `src` until their strand
is showing, because moving a section (the fold-away `.secbody` wrapper, the workspace build)
makes a lazy iframe load anyway. Keep the
running order in `README.md` when adding a strand, or the script has nothing to build from.
Without JS the page shows exactly as written.

---

## House style — JavaScript

One `<script>` block at the end of each page, wrapped in an IIFE.

Written defensively, because it runs on school devices and student phones:

- `var`, not `let`/`const`, in the existing files — stay consistent within a file
- Index loops over NodeLists, not `forEach`, in older sections
- No `:scope`, no optional chaining, no arrow functions in the existing code
- Guard every DOM lookup — `if (!el) return;`
- Wrap anything that can throw

New code may use modern syntax if the whole file is being rewritten, but do not mix styles
inside one file.

---

## House style — writing

The site is read by MYP 4 students, often mid-assessment on a phone. Content should be:

- **Direct.** Short sentences. No filler.
- **Specific.** "Cite 10–12 secondary sources" not "cite plenty of sources".
- **Honest about weaknesses.** Worked examples carry both a "why this works" note and, where
  relevant, a "what is missing" note. Do not present flawed exemplars as flawless.
- **British spelling**, except where quoting IB or a student verbatim.
- **Never invent a rubric descriptor.** Band wording comes from Dev's task-specific
  clarification. If a band's wording is unknown, ask rather than writing a plausible version.

Avoid: em-dash-heavy prose, "delve", "leverage", "in today's fast-paced world", bold on every
other phrase.

---

## Progress codes

Checklist saving lives in `assets/progress.js`, linked after the page script with the page's
Worker key: `<script src="../assets/progress.js" data-page="criterion-a"></script>`. It adds the
"Save your progress." card above every `.clbar` and the Get / Enter / Connected dialogs. Never
change its `hash()` or `labelOf()`, and never change a page's `data-page` key: saved ticks and
teacher notes hang off both. The four MYP 4 & 5 criterion pages use it (`criterion-a` to
`criterion-d`), and so does MYP 3 Criterion A (`myp3-criterion-a`, Dec 2026). A code restores
ticks by strand and item text, not by page, so an item worded the same on two pages in the
same strand would tick on both: keep item text distinct between pages.

**Off for now (Dev, 3 Dec 2026), because no student was using them.** On those five pages the
`progress.js` tag sits inside an HTML comment, with its `data-page` key unchanged. The
sidebar "Your progress" card in `strand.js` shows only when a page loads `progress.js`. To switch
codes back on, take the tag out of the comment. Saved data in D1 is untouched.

---

## Adding a new strand

1. Write the content into `<div data-panel="X">` in the criterion page
2. Remove `hidden` from that div
3. Remove `todo` from its tab button
4. Update `TOTALS` in `teacher.html` with that strand's checklist item count

The checklist tracker, mobile jump menu and scroll reveal all wire themselves up
automatically. No script changes needed.

Follow the running order documented in `README.md` so strands stay consistent.

---

## Adding a new criterion page

Copy `criterion-a.html`, strip the panel contents, change the objectives and tabs.

This is the right moment to extract the shared CSS into `assets/style.css` — do not create a
fifth copy of 700 lines of duplicated styles.

Then on `index.html`, turn that criterion's tile from a `<div>` into an `<a>` and change
"Coming" to "Open".

---

## Testing

There is no test suite. Before saying a change is done:

- Confirm HTML tags balance (`<div>` count matches `</div>`)
- Syntax-check the inline script — `node --check` on the extracted JS
- Open in a browser at desktop and at ~390px wide
- If the change touches the API, test against the live Worker, not `file://`

---

## Things Dev has already decided

- Progress codes go in the URL rather than browser storage, so a bookmark carries them
- The teacher page is linked from the landing page — the key protects the data, not obscurity
- `events` table stays, even though nothing reads it yet
- Three-state teacher notes (open / planned / addressed), not a simple done toggle
- No AI-generated grades. Feedback tooling, if built, diagnoses and never scores
