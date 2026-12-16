# Map of shelfprint.html

For shelfprint.html 1.27.0. Made by `node map.js` in `tests/`; don't edit it by hand. The pull request checks fail when it's out of step with the page, so run it whenever the page changes and commit both files.

Line numbers are for this version. To change something, find it here, then read only those lines of the page. The notes come from the page's own comments, so a better comment in the page makes a better entry here.

## The file

| Lines | What |
|---|---|
| 1–8 | Document head: character set, viewport, title, icons |
| 9–41 | `SETTINGS`: the starting choices self-hosters edit. Not formatted by Prettier |
| 42–2192 | Stylesheet |
| 2194–2358 | Page markup: the page shell and the dialogs (most content is drawn by the script) |
| 2359–14473 | The script: everything the page does |

## Stylesheet

| Line | Section |
|---|---|
| 177 | top bar + tabs |
| 464 | covers |
| 507 | Show complete, uncropped covers in book details |
| 592 | year rows |
| 660 | charts |
| 805 | tags |
| 1014 | empty state |
| 1105 | cover lookup progress |
| 1146 | settings |
| 1294 | modals |
| 1771 | read by screen readers, not shown |
| 1793 | on a phone the cover notice is just its line, its bar, and its buttons; the help is in Settings |
| 1996 | A card that can't be saved: what's wrong, in a sentence, and the one-click changes that fix it |

## Page markup

The fixed elements with an `id`, at the top two levels. Dialogs are `.modal` elements, hidden until opened.

| Line | id | Element | Label or role |
|---|---|---|---|
| 2195 | `#root` | `<div class="viz-root">` |  |
| 2196 | &nbsp;&nbsp;`#bar` | `<div class="bar">` |  |
| 2210 | &nbsp;&nbsp;`#tip` | `<div class="tip">` | tooltip |
| 2211 | &nbsp;&nbsp;`#looktoast` | `<div class="toast">` | status |
| 2212 | &nbsp;&nbsp;`#sr-live` | `<div class="sr-only">` |  |
| 2213 | &nbsp;&nbsp;`#file` | `<input>` |  |
| 2216 | `#bookm` | `<div class="modal viz-root">` |  |
| 2223 | `#setm` | `<div class="modal viz-root">` |  |
| 2230 | `#cardm` | `<div class="modal viz-root">` |  |
| 2314 | `#share` | `<div class="modal viz-root">` |  |

## Script sections

| Lines | Section | Parts |
|---|---|---|
| 2361–2456 | [Opening](#opening-23612456) |  |
| 2457–2523 | [browser storage](#browser-storage-24572523) |  |
| 2524–2565 | [state](#state-25242565) |  |
| 2566–2628 | [connections (settings)](#connections-settings-25662628) |  |
| 2629–3133 | [reading the file](#reading-the-file-26293133) |  |
| 3134–3373 | [filters, views, and the back button](#filters-views-and-the-back-button-31343373) | manga and comics |
| 3374–3749 | [covers](#covers-33743749) |  |
| 3750–4042 | [small helpers](#small-helpers-37504042) |  |
| 4043–4080 | [layout scaffolding](#layout-scaffolding-40434080) |  |
| 4081–6239 | [drawing the page](#drawing-the-page-40816239) | year view: find a book; month view; year view; stacks: volumes of one series on a month's covers; table; footer |
| 6240–6689 | [book details](#book-details-62406689) | arrow keys between books |
| 6690–6725 | [picked covers not yet in the sheet (footer)](#picked-covers-not-yet-in-the-sheet-footer-66906725) |  |
| 6726–6817 | [first-lookup progress](#first-lookup-progress-67266817) |  |
| 6818–7041 | [settings panel](#settings-panel-68187041) |  |
| 7042–7500 | [images: what all three kinds share](#images-what-all-three-kinds-share-70427500) | covers for images; text and shapes on a canvas; saving, copying, and sharing an image |
| 7501–8041 | [the month or year image](#the-month-or-year-image-75018041) |  |
| 8042–10426 | [book cards: images about one book](#book-cards-images-about-one-book-804210426) |  |
| 10427–14191 | [My Year in Books: a set of images about one year](#my-year-in-books-a-set-of-images-about-one-year-1042714191) | My Month in Books: The shelf, and A month in numbers |
| 14192–14471 | [loading and starting up](#loading-and-starting-up-1419214471) | sample books: public-domain classics, with an invented reader's ratings and notes |

## Script, section by section

A name with `()` is a function. Short entries with no comment are listed after each table.

### Opening (2361–2456)

The CONTENTS comment, the version, and the smallest helpers used everywhere.

| Lines | Name | Note |
|---|---|---|
| 2397 | `VERSION` | Shelfprint: the whole page's script. |
| 2398–2411 | `MONTHS` |  |
| 2414–2418 | `esc()` |  |
| 2420–2426 | `ratingLabel()` |  |
| 2429–2432 | `listenTime()` | listening time in words: hours from one hour up, minutes below it, and never 0 for some listening |
| 2433–2438 | `listOr()` |  |
| 2439–2444 | `listAnd()` |  |
| 2448 | `radioVal()` | the chosen option of a radio group |
| 2453 | `TOUCH` | phones and tablets: no hover, so tooltips open on tap |

Also: `MONTHS_SHORT` 2412, `$()` 2413, `fmt1()` 2419, `plural()` 2427, `pad2()` 2445, `isoDay()` 2446, `sleep()` 2447, `setRadio()` 2449, `tapHint()` 2454, `TAP_WORD` 2456.

### browser storage (2457–2523)

| Lines | Name | Note |
|---|---|---|
| 2461 | `UNSAVED` | Saved choices. |
| 2462–2493 | `store` |  |
| 2498–2521 | `KEYS` | Everything this page keeps in the browser, by key. |
| 2522 | `savedHandle()` | the reader's name or handle for images, or the page's default |

### state (2524–2565)

Everything the page remembers while it is open.

| Lines | Name | Note |
|---|---|---|
| 2528 | `ALL_BOOKS` | the loaded file |
| 2529 | `DIMS` | the rating matrix columns found in the file: [{key,label,short,tiny,i}] |
| 2530 | `HAS_COLUMN` | which known columns have anything in them, by field name |
| 2531 | `YEARS` | the years that have finished or DNF books, newest first |
| 2532 | `ISSUES` | what the file couldn't settle (see resolveYear and renderReport) |
| 2533 | `DECIMAL_COMMA` | the file separates fields with semicolons, so its numbers use a decimal comma (see num) |
| 2534 | `DATE_ORDER` | how the file writes dates like 05/03/2026 (see dateOrder) |
| 2535 | `SOURCE_NAME` | the file's name, for the footer |
| 2536 | `SAMPLE` | showing the built-in sample books |
| 2537 | `STALE_NOTE` | set when a published sheet couldn't be reached and a saved copy is showing |
| 2539 | `YEAR` | what is on screen |
| 2540 | `VIEW` | "year", or a month number 0-11 |
| 2541 | `FILTER` | {kind, value} when the page shows only matching books |
| 2542 | `TABLE_SORT` | the table's sort column and direction |
| 2545 | `pickListOpen` | the footer's list of picked covers not yet in the sheet |
| 2547 | `HIST_MODAL` | dialogs and the back button |
| 2548 | `lastFocus` | where focus goes back to when a dialog closes |
| 2553 | `FOCUS_NEXT` | where focus goes after the next redraw, when the control that had it is gone (see render) |
| 2554 | `NAV` | the list the open book came from, for the arrow keys: {sel, k, i, table} |
| 2555 | `OPEN_BOOK` | the book whose details are open |
| 2557 | `SHARE` | images |
| 2558 | `SHARE_BLOB` | the preview as a PNG, once it has been drawn |
| 2561 | `SHARE_SESSION` | Each time the image dialog opens is a session; closing it ends one. |
| 2562 | `MYB` | the open set (My Year or My Month in Books): {p, y, pop, cards, order, off, cur, edit, whyOpen} |
| 2563 | `MYB_SHARE_FILES` | its images made ready for the phone's share sheet; cleared when anything changes |
| 2564 | `CARD` | the open book card: {b, img, proxied, keepSwap, cur, cards, blobs, kindSet, layoutSet, tags, blob, over} |

Also: `REPORT_OPEN, REPORT_HIDDEN` 2543, `FILTER_PUSHED, IGNORE_POP, AFTER_BACK, LOAD_GEN` 2549.

### connections (settings) (2566–2628)

| Lines | Name | Note |
|---|---|---|
| 2567–2594 | `CONNECTIONS` |  |
| 2597–2606 | `CFG` |  |
| 2608–2614 | `saveCfg()` |  |
| 2615–2626 | `applyFont()` |  |

Also: `CFG_KEYS` 2595, `LOCKED` 2596, `cfgSeen()` 2607.

### reading the file (2629–3133)

| Lines | Name | Note |
|---|---|---|
| 2631–2642 | `FIELDS` |  |
| 2650–2684 | `findDims()` | The rating matrix is whatever score columns sit just left of "Matrix Average" (up to eight), so readers can… |
| 2685–2691 | `normalizeHeader()` |  |
| 2695–2710 | `pickDelimiter()` | Which character separates the fields: whichever splits a line near the top into the most column names the… |
| 2711–2746 | `parseDelimited()` |  |
| 2750–2759 | `num()` | A number as the sheet writes it. |
| 2760–2768 | `hours()` |  |
| 2774–2777 | `realDay()` | Dates as a sheet writes them. |
| 2781–2792 | `dateOrder()` | Day/month or month/day: decided by the dates that can be read only one way (05/13 or 13/05). |
| 2795–2825 | `readDate()` | {date}, {y, m} with m null for a year alone, {bad: why}, or null for a blank cell. |
| 2826–2837 | `displayAuthor()` |  |
| 2841 | `VOLUME_END` | A volume at the end of a title, and what sets it off: ", Vol 2", " Vol.2", " (Book 3)", " #4", ", Volume 0.5". |
| 2846 | `SHORT_TITLE_MAX` | The short title, for grids, charts, and images. |
| 2847–2857 | `cleanTitle()` |  |
| 2858 | `pubYearText()` | the sheet writes a year before 1 as -700 |
| 2859–2865 | `formatKind()` |  |
| 2869–2874 | `STATUS_WORDS` | The template's four statuses, and the plain ways of writing them that sheets already use. |
| 2875–2882 | `normStatus()` |  |
| 2887–2903 | `newIssues()` | Which year a book belongs to. |
| 2912 | `VOLUME_MARKS` | A title that looks like a volume in a series, for the advisory "a title like a volume, but no Series." The… |
| 2913–2925 | `looksLikeVolume()` |  |
| 2927–2947 | `resolveYear()` | part: an End date with only a year and month, or a year ({y, m}) |
| 2948–3132 | `toBooks()` |  |

Also: `DEFAULT_DIMS` 2644, `truthy()` 2769, `NUM_DATE` 2778.

### filters, views, and the back button (3134–3373)

| Lines | Name | Note |
|---|---|---|
| 3137–3146 | `FILTER_KINDS` |  |
| 3148 | `PERSONAL_KINDS` | Filters whose values can name a person or a private group. |
| 3149–3154 | `FLAG_LABEL` |  |

Also: `inScope()` 3135, `KIND_LABEL` 3155.

#### manga and comics (3157–3373)

Books told in pictures, going by the Form column.

| Lines | Name | Note |
|---|---|---|
| 3164–3173 | `COMICS_FORMS` | [what the Form column says, the family it belongs to, one, several] |
| 3176–3194 | `comicsSummary()` | What to call a set of them: the one form when they share it ("manga", "graphic novels"), otherwise the pair. |
| 3196–3201 | `KIND_COLOR` |  |
| 3204–3213 | `GENDER_PHRASE` | A filter as the images name it: a phrase, not a column and a value ("By women", "Originally in Japanese"). |
| 3215–3220 | `AUDIENCE_PHRASE` |  |
| 3221–3226 | `FLAG_PHRASE` |  |
| 3227–3272 | `filterPhrase()` |  |
| 3273–3278 | `filterText()` |  |
| 3284–3287 | `backQuietly()` | Back button: a filter or an open dialog gets its own history step, so the phone's back button (or the… |
| 3291 | `stepState()` | Each history step records the filter it had, so Back undoes things in the order they were done: a view, then… |
| 3292–3296 | `pushStep()` |  |
| 3298–3303 | `announce()` | say something to a screen reader without moving focus |
| 3304–3334 | `setFilter()` |  |
| 3335–3344 | `clearFilter()` |  |
| 3349–3356 | `parseHash()` |  |
| 3357–3365 | `go()` |  |
| 3366–3372 | `setYear()` |  |

Also: `comicsForm()` 3174, `KIND_ORDER` 3195, `FORMAT_PHRASE` 3214, `applyFilter()` 3279, `hashFor()` 3345.

### covers (3374–3749)

| Lines | Name | Note |
|---|---|---|
| 3376–3380 | `normalize()` | Keeps letters and digits in any script (Japanese, Cyrillic, Arabic…), so titles in those scripts don't… |
| 3381–3385 | `normalizeLegacy()` |  |
| 3388 | `titleAuthorKey()` | One identity per book for everything cover-related: its Record ID when it has one, otherwise title + author. |
| 3391 | `pinKey()` | a cover link the reader pasted for this book |
| 3392 | `legacyPinKey()` | the same, saved before the book had a Record ID |
| 3393 | `lookupKey()` | cover lookup results ("none" = searched, no match) |
| 3399–3419 | `migrateCoverKeys()` | Carry saved covers forward without guessing: 1. |
| 3422–3447 | `SERVICES` | ---- Each service gets its own pace, and its own pause when it can't be reached or asks the page to slow down. |
| 3455–3460 | `schedule()` |  |
| 3461–3486 | `pump()` |  |
| 3491–3495 | `noteError()` |  |
| 3496–3530 | `async getJSON()` |  |
| 3532 | `failedIds` | books whose lookups hit trouble are tried again once the services are ready, up to four rounds |
| 3536–3546 | `lookupsSettled()` |  |
| 3547–3561 | `retryFailed()` |  |
| 3562–3577 | `probeImage()` |  |
| 3578–3584 | `async olSearch()` |  |
| 3585–3598 | `async gbSearch()` |  |
| 3599–3606 | `isGoogleUrl()` |  |
| 3607–3671 | `async findCover()` |  |
| 3672–3681 | `PLACEHOLDER_COLORS` |  |
| 3682–3686 | `textHash()` |  |
| 3687 | `placeholderColor()` | a book without a cover keeps one colour everywhere |
| 3689–3727 | `coverEl()` |  |
| 3728–3748 | `bookBtn()` |  |

Also: `bookKey()` 3389, `coverKey()` 3390, `serviceOf()` 3448, `servicePaused()` 3449, `pauseService()` 3450, `class Skip` 3454, `lookupsBusy()` 3487, `LOOKUP` 3488, `lookupIds, settledIds` 3489, `retryRound, retryTimer, retryAt` 3533, `coverCache` 3688.

### small helpers (3750–4042)

| Lines | Name | Note |
|---|---|---|
| 3751–3756 | `diamonds()` |  |
| 3758–3762 | `showTip()` |  |
| 3763–3777 | `moveTip()` |  |
| 3788–3838 | `bindTip()` | noFocus: a mark that's one of many in a row reached another way (the heatmap's cells) |
| 3839–3860 | `if (TOUCH) …` |  |
| 3862–3867 | `svgNode()` |  |
| 3868–3876 | `htmlNode()` |  |
| 3877–3890 | `seqColor()` |  |
| 3891–3905 | `correlation()` |  |
| 3907–3912 | `median()` |  |
| 3915–3921 | `truncate()` | shortened to n characters; a volume at the end stays, as on the images ("The Guy She Was…, Vol. |
| 3922–3926 | `ranked()` |  |
| 3927–3939 | `countBy()` |  |
| 3940–3944 | `titlesTip()` |  |
| 3945–3957 | `clickable()` |  |
| 3960–4035 | `barChart()` | horizontal bars: items {label,value,tip,filter:[kind,value],display} |
| 4036–4041 | `meter()` |  |

Also: `tip` 3757, `hideTip()` 3778, `tipArmed` 3781, `disarm()` 3782, `tipText()` 3786, `SVGNS` 3861, `mean()` 3906, `width()` 3913.

### layout scaffolding (4043–4080)

| Lines | Name | Note |
|---|---|---|
| 4045–4052 | `section()` |  |
| 4053–4067 | `card()` |  |
| 4069–4079 | `twoColumn()` | consecutive two-up blocks share one masonry: each card sits under the card above it in its own column |

Also: `main` 4044.

### drawing the page (4081–6239)

| Lines | Name | Note |
|---|---|---|
| 4082–4274 | `render()` |  |
| 4278–4405 | `renderReport()` | What the file couldn't settle: books with no year, dates that disagree, duplicate Record IDs. |
| 4406–4452 | `renderTabs()` |  |
| 4454–4576 | `renderTiles()` |  |

#### year view: find a book (4578–4749)

Finds a book by title or author in the selected year and opens its details.

| Lines | Name | Note |
|---|---|---|
| 4584–4588 | `fold()` |  |
| 4593 | `seriesKey()` | One series, everywhere on the page: books are in the same series when their Series is the same, ignoring… |
| 4595–4612 | `findHits()` |  |
| 4613–4676 | `finderEl()` |  |
| 4677–4681 | `chooseFind()` |  |
| 4682–4692 | `markFind()` |  |
| 4693–4748 | `drawFind()` |  |

Also: `FIND, FIND_MAX` 4582, `sameSeries()` 4594.

#### month view (4750–5558)

| Lines | Name | Note |
|---|---|---|
| 4751–4787 | `renderMonth()` |  |
| 4789–4835 | `renderMatrixBooks()` |  |
| 4836–4937 | `heatmap()` |  |
| 4938–5006 | `gutPlot()` |  |
| 5007–5019 | `gutInsight()` |  |
| 5020–5065 | `renderCorrCard()` |  |
| 5067–5145 | `divergingBars()` | bars that grow left (negative) or right (positive) from a zero line, for values from −1 to 1 |
| 5148–5150 | `tagCounts()` | tags |
| 5151–5249 | `renderThreads()` |  |
| 5252 | `GENDER_ORDER` | who / mix |
| 5257–5340 | `renderWho()` |  |
| 5341–5371 | `renderMix()` |  |
| 5372–5474 | `renderOrigins()` |  |
| 5475–5525 | `renderTime()` |  |
| 5526–5557 | `renderAside()` |  |

Also: `genderColor()` 5253.

#### year view (5559–5907)

| Lines | Name | Note |
|---|---|---|
| 5560–5708 | `renderYear()` |  |
| 5709–5810 | `monthColumns()` |  |
| 5811–5871 | `ratingColumns()` |  |
| 5874–5882 | `numberRuns()` | Sorted numbers as text, with a dash only across numbers that follow one another: 1–3, 5, 7–8. |
| 5886–5897 | `seriesGroups()` | The year's series, one row each (see sameSeries). |
| 5899–5907 | `seriesName()` | a series' name, the way most of its books write it (in a tie, the way that comes first) |

#### stacks: volumes of one series on a month's covers (5908–6114)

With stacking on, the books of one series (sameSeries) finished in the period take one place in the grid…

| Lines | Name | Note |
|---|---|---|
| 5914–5940 | `stackCells()` |  |
| 5944–5964 | `topPlaces()` | The books in the first `limit` places of bs, in order, when the books of a series that stacks share one… |
| 5967–5973 | `stackShown()` | The covers a stack draws, back to front: in front, the last finished book whose cover loaded (a title card… |
| 5974–5995 | `makeStack()` |  |
| 5998–6009 | `stackRating()` | What a stack shows for ratings: diamonds when every rated book in it has the same rating; otherwise each… |
| 6010–6018 | `seriesAuthors()` |  |
| 6019–6043 | `renderSeries()` |  |
| 6044–6113 | `renderExtremes()` |  |

#### table (6115–6193)

| Lines | Name | Note |
|---|---|---|
| 6116–6192 | `renderTable()` |  |

#### footer (6194–6239)

| Lines | Name | Note |
|---|---|---|
| 6195–6201 | `sourceUrl()` |  |
| 6202–6238 | `renderFooter()` |  |

### book details (6240–6689)

| Lines | Name | Note |
|---|---|---|
| 6241–6256 | `openModal()` |  |
| 6257–6293 | `hideModal()` |  |
| 6294–6301 | `closeModal()` |  |
| 6302–6332 | `addEventListener("popstate", …)` |  |
| 6333–6337 | `document.querySelectorAll(".modal").forEach(…)` |  |
| 6343–6371 | `addEventListener("keydown", …)` | Keep Tab inside an open dialog instead of wandering into the page behind it. |

#### arrow keys between books (6372–6689)

With a book open, Left and Right open the previous or next book in the list it was opened from, in that…

| Lines | Name | Note |
|---|---|---|
| 6384–6393 | `navFrom()` |  |
| 6394–6411 | `navStep()` |  |
| 6412–6434 | `addEventListener("keydown", …)` |  |
| 6435–6629 | `openBook()` |  |
| 6633–6650 | `coverCredit()` |  |
| 6651–6659 | `pinSaveNote()` |  |
| 6660–6672 | `coverChooser()` |  |
| 6675–6688 | `coverShareNote()` | Rows that share a cover choice, said out loud: same title and author with no Record ID share one; a Record… |

Also: `NAV_SEL` 6379, `navItems()` 6380, `OL_LINK, GB_LINK` 6631.

### picked covers not yet in the sheet (footer) (6690–6725)

| Lines | Name | Note |
|---|---|---|
| 6691–6696 | `unsavedPicks()` |  |
| 6697–6712 | `updateUnsavedLine()` |  |
| 6713–6723 | `document.addEventListener("click", …)` |  |

### first-lookup progress (6726–6817)

| Lines | Name | Note |
|---|---|---|
| 6732–6747 | `setHTMLKeepFocus()` | Replaces what's inside el only when it changed, and keeps focus on the same control when it does, so a part… |
| 6749–6750 | `roomForToast()` | leaves room at the bottom of the page while the cover notice shows, so nothing is under it |
| 6755–6806 | `updateToastInner()` |  |
| 6807–6815 | `toast.addEventListener("click", …)` |  |

Also: `toast` 6727, `toastDoneAt, toastExpired` 6728, `updateToast()` 6751.

### settings panel (6818–7041)

| Lines | Name | Note |
|---|---|---|
| 6819–6827 | `settingsChanged()` |  |
| 6828–6890 | `connControls()` |  |
| 6891–6905 | `foundCovers()` |  |
| 6906–6912 | `foundCoversTSV()` |  |
| 6914–7039 | `openSettings()` |  |

### images: what all three kinds share (7042–7500)

The page makes three kinds of image, each with its own layout: - the month or year image: a grid of covers…

| Lines | Name | Note |
|---|---|---|
| 7049 | `CREDIT` | the optional small credit on an image |
| 7051 | `IMAGE_SIZES` | [width, height] in px |
| 7057–7065 | `sizeCanvas()` | Resolution: every layout is drawn in the px above, and a Double image is the same drawing at twice the size. |
| 7067 | `shadowScale()` | Shadows ignore a canvas's scale, so their sizes are multiplied by it to look the same at either resolution. |
| 7069–7070 | `DOUBLE_NOTE` | What a dialog says about a Double image |
| 7074–7078 | `async fontsReady()` | Wait for the typefaces an image uses, but never more than 2.5 seconds: without them it is drawn in the… |
| 7080–7085 | `withLetterSpacing()` | Letter-spaced text (the small capitals above a heading), where the browser supports it. |
| 7086–7090 | `spacedText()` |  |

Also: `FORMAT_NAMES` 7052, `SERIF, SANS` 7071.

#### covers for images (7092–7207)

| Lines | Name | Note |
|---|---|---|
| 7094 | `proxyUrl()` | the optional share-image fallback |
| 7096–7102 | `async coverCandidates()` | Every cover address worth trying for a book: the one showing on the page first, then the rest. |
| 7105–7108 | `SHARE_THEME` | Paper and Ink for the month or year image and My Year in Books. |
| 7109–7118 | `loadCors()` |  |
| 7125–7160 | `biggerCover()` | A bigger copy of a cover, where its address says what size to send: Google Books sends a thumbnail about 128… |
| 7163 | `swappedCover()` | A different cover made it into an image than the one shown on the page (usually: the chosen Cover URL's host… |
| 7167–7174 | `async loadProxied()` | A cover through the share-image fallback: the bigger copy first here too, then the address as it was |
| 7175–7207 | `exportImage()` |  |

Also: `exportImgCache` 7093, `cacheBust()` 7119, `swapNote()` 7164.

#### text and shapes on a canvas (7208–7477)

| Lines | Name | Note |
|---|---|---|
| 7210–7213 | `GRAPHEME` | Graphemes keep accents and emoji whole when a word has to be broken between characters. |
| 7216–7228 | `breakWord()` | a word wider than maxW, in pieces that fit (Japanese and Chinese titles have no spaces to break at) |
| 7232–7240 | `fillWhole()` | The reader's words, and names from the sheet, are drawn whole on images, never shortened with "…". |
| 7244 | `RTL_CHAR` | Right-to-left text (Hebrew, Arabic, Persian, Urdu) in text that's set one word at a time: a paragraph whose… |
| 7251–7275 | `bidiLine()` | items: [{t, w (its width)}] in reading order; returns them in drawing order, left to right, with x from 0 |
| 7276–7281 | `fitText()` |  |
| 7282–7311 | `wrapLines()` |  |
| 7315–7360 | `coverTile()` | One cover in a grid of covers (the month or year image, and My Year in Books): cropped to fill its tile… |
| 7366–7410 | `stackTile()` | A stack in a grid of covers: the last finished volume with a cover in front (see stackShown), full size, in… |
| 7412–7429 | `drawStackRating()` | a stack's ratings under it, with their middle at y: diamonds, or one diamond and the ratings as numbers |
| 7430–7442 | `rrect()` |  |
| 7443–7477 | `drawDiamonds()` |  |

Also: `graphemesOf()` 7214, `dirOf()` 7245, `paraDir()` 7249.

#### saving, copying, and sharing an image (7478–7500)

| Lines | Name | Note |
|---|---|---|
| 7479–7486 | `canvasToBlob()` |  |
| 7489–7499 | `downloadBlob()` |  |

Also: `pngFile()` 7487, `copyImage()` 7488.

### the month or year image (7501–8041)

| Lines | Name | Note |
|---|---|---|
| 7502–7572 | `openShare()` |  |
| 7574 | `stackOpts()` | the stacking choices, as the dialog has them now (both off where it doesn't offer them) |
| 7575–7602 | `syncShareMode()` |  |
| 7603–7611 | `drawShare()` |  |
| 7616 | `shareFooter()` | the reader's handle and the credit choice, as the dialog has them now |
| 7618 | `EXPORTING` | set exports under way: a redraw mustn't turn their buttons back on, or start a second one |
| 7619–7628 | `setShareBusy()` |  |
| 7629–7906 | `async drawSingle()` |  |
| 7907–7913 | `CAN_SHARE_FILES` |  |
| 7920–7981 | `$("#share-native").onclick = …` | Phones only open the share sheet straight after a tap. |
| 7982–7990 | `shareName()` |  |
| 8001–8005 | `document.querySelectorAll('#share input[name="smode"]').for…(…)` |  |
| 8010–8021 | `{ … }` |  |
| 8022–8029 | `$("#share-dl").onclick = …` |  |
| 8030–8040 | `$("#share-copy").onclick = …` |  |

Also: `canvasBlob()` 7991.

### book cards: images about one book (8042–10426)

A book's details window is a record; an image card is a publication.

| Lines | Name | Note |
|---|---|---|
| 8052–8056 | `CARD_PERSONAL` |  |
| 8060–8064 | `personKeys()` | "Art by" for manga and comics, from Illustrator / artist, written the way Author is ("Last, First" or "First… |
| 8065–8071 | `artBy()` |  |
| 8073–8078 | `CARD_INC` | [key, label, available for this book?] defaults: see cardPrefs() |
| 8080 | `cardSubs()` | Sub-genres without any that just repeat the Genre, so a card never says "Fiction · Fiction" |
| 8082 | `CARD_PER_BOOK` | Genre and Sub-genres follow each book, not the last card: sub-genres when it has them, otherwise genre |
| 8083 | `CARD_EXCERPTS` | "Edit for card" text typed this visit, by read (readKey); never saved |
| 8085–8088 | `readKey()` | one read of a book: a reread is another card, with its own words |
| 8090–8092 | `creditOn()` | One remembered choice for the "Shelfprint" credit, shared by book cards, the month image, and My Year in Books |
| 8093–8097 | `setCredit()` |  |
| 8099–8101 | `imageScale()` | One remembered choice for resolution too, shared the same way: Double makes every image twice as wide |
| 8102–8106 | `setHires()` |  |
| 8107–8132 | `cardPrefs()` |  |
| 8135 | `CARD_INC_LATER` | Include options added later, with their defaults. |
| 8138 | `CARD_IN_PROGRESS_OFF` | A book still being read starts with these off, whatever was chosen for the last card, and choosing them on… |
| 8139–8163 | `saveCardPrefs()` |  |
| 8167–8179 | `newAuthorLabel()` | "First book I've read by this author" only where the log shows it: the earliest dated new-to-me book by that… |
| 8185–8186 | `cardDay()` | "November 24", with the year when it isn't this year |
| 8191–8207 | `cardOpeners()` | Top lines a reader can pick for a book still being read: [key, heading, date]. |
| 8211–8220 | `cardKicker()` | The line at the top of a book card, from Status and the dates, as a heading and a date kept apart: where the… |
| 8223–8224 | `cardSeries()` | where a book stands in its series, as the sheet records it: "Vol." for manga and comics, as the page counts… |
| 8226–8227 | `cardOrigLang()` | the original language is worth a mention only when it isn't the language the book was read in |
| 8234–8259 | `seriesEarlier()` | Earlier books in the same series, from the whole log (not just this year or the filter): finished books in… |
| 8265 | `RECENT_MAX` | Recently finished books, for a card about a book still being read ("Finished / Up next"): the 10 most recent… |
| 8268–8281 | `recentFinished()` |  |
| 8283–8284 | `finishedOn()` | when a recently finished book was finished, as its caption says it: "November 30", or "in November" |
| 8286–8287 | `seriesPlace()` | how an earlier book is named in the dialog: its place in the series, when the sheet has it, and its title |
| 8289–8295 | `CARD_LABELS` | Labels a reader can put above their words on a card for a book still being read (never chosen for them) |
| 8298–8303 | `textKind()` | The text's kind starts from its quotation marks: all of it in quotation marks is a quotation; a quoted… |
| 8304–8308 | `unquote()` |  |
| 8310–9504 | `BookCard` |  |
| 9509–9514 | `cardProgress()` | Progress typed for this card: a whole number from 1 to 100, or null when the box is empty, holds 0 (so a… |
| 9516–9519 | `cardLabel()` | the label chosen for the reader's words, or the one they typed |
| 9520–9526 | `cardText()` |  |
| 9527–9657 | `openCard()` |  |
| 9658–9676 | `syncCardKind()` |  |
| 9679 | `CARD_STANDARD_ONLY` | Cover feature has no room for the matrix: that option is greyed out there, not removed, and keeps its… |
| 9680–9695 | `syncCardStandardOnly()` |  |
| 9696–9709 | `syncCardRevert()` |  |
| 9710–9719 | `syncCardLayout()` |  |
| 9722–9747 | `syncCardOpener()` | The top-line choices follow "Reading status and date": greyed out when it's off. |
| 9748–9752 | `cardBeside, cardPrev, otherBook` |  |
| 9754–9763 | `syncCard()` | bring every control in the card dialog in line with the text and the choices made so far |
| 9768–9773 | `cardStale()` | Typing waits a moment before the card is redrawn. |
| 9778 | `CARD_FIX_TRY` | A card that can't be saved: one sentence for each thing that doesn't fit, and up to three changes that each… |
| 9779–9856 | `showCardFix()` |  |
| 9857–10148 | `async drawCard()` |  |
| 10152 | `THUMB` | A page's thumbnail, drawn small (160 px wide) for the row under the preview: a full-size PNG of every page… |
| 10153–10163 | `cardThumb()` |  |
| 10165–10169 | `releaseCards()` | a card set's pages, once they're no longer shown or saved: their memory goes back |
| 10170–10177 | `showCardPage()` |  |
| 10178–10425 | `{ … }` | dialog wiring |

Also: `CARD_THEME` 8049, `cardKickerDate()` 8180, `inProgress()` 8187, `kickerText()` 8221, `finishedWhen()` 8266, `CARD_BUTTONS` 9764, `setCardBusy()` 9765, `LONG_WHY` 9774.

**Inside `BookCard`** (8310–9504), in parts: the pieces every card shares (8599); Standard and Cover feature: one card (8928); Long-form: a review across a numbered set of cards (9201)

| Lines | Name | Note |
|---|---|---|
| 8321–8324 | `SEGMENTER` | A word wider than its line (a long link, an unbroken string, a script written without spaces) is broken… |
| 8326–8338 | `split()` |  |
| 8339–8352 | `wrap()` |  |
| 8359–8377 | `runs()` | words as runs, so Mixed can set passages inside quotation marks in italics and leave the rest as typed |
| 8378–8407 | `layout()` |  |
| 8409–8442 | `drawAt()` |  |
| 8443–8449 | `fitTo()` |  |
| 8451–8453 | `ATTR_FONT, SOURCE_FONT, ATTR_LINE_H` | The quotation's credit wraps like any other text: "— Author," in the sans, the source work in italics. |
| 8454–8486 | `attrLines()` |  |
| 8487–8504 | `drawAttr()` |  |
| 8511–8534 | `chipRows()` | Tags wrap onto up to three rows. |
| 8536–8585 | `cover()` |  |
| 8587–8597 | `titleLines()` | a title is fitted whole: smaller type for a long one, never cut off after a set number of lines |
| 8602–8636 | `openFrame()` | Every piece of text drawn above the footer is measured as it's drawn. |
| 8639–8675 | `closeFrame()` | footer: the optional credit on the left, the reader's handle (and "2 / 3" in a set) on the right. |
| 8678–8699 | `drawGaps()` | What doesn't fit, outlined where it would go, with a short label. |
| 8701–8707 | `textGap()` |  |
| 8708–8721 | `kicker()` |  |
| 8723 | `LABEL_H` | The reader's label above their words ("First impressions"), in small spaced capitals in the accent colour |
| 8724–8733 | `noteLabel()` |  |
| 8736–8758 | `headline()` | Headline style: the top line large, in the serif, at most two lines, with its date in smaller type beneath. |
| 8760 | `HEADLINE_COVER` | With a headline, the cover beside the book is a little larger than with a small top line, for each size |
| 8762–8763 | `headParts()` | the top line as a headline, when that style is chosen and there's a top line to show |
| 8766–8773 | `cardTop()` | The top of every single card and the first Long-form card: the small top line, or the headline (centered in… |
| 8775–8785 | `bookBlock()` | the book beside its cover, larger with a headline; and with a headline, a thin rule between the book and the… |
| 8788 | `PROGRESS_H` | Progress the reader typed for this card: "42% through" over a thin bar, from x (or centered on it) at y. |
| 8789–8808 | `progress()` |  |
| 8810–8852 | `drawTop()` | the book beside its cover: title, author, rating, facts. |
| 8854–8862 | `bandBody()` | matrix and tags: a band above the footer. |
| 8863–8925 | `drawBand()` |  |
| 8929–9191 | `render()` |  |
| 9193–9199 | `renderCard()` | Standard: when a card has room to spare (a short note, or the tall story size), center the block vertically |
| 9217–9230 | `sentenceUnits()` |  |
| 9232 | `clauseEnd()` | inside a sentence, a break can fall after a semicolon, a colon, or a dash (spaced, or ending a word) |
| 9233–9243 | `clauseUnits()` |  |
| 9244–9438 | `longPlan()` |  |
| 9439–9502 | `renderLong()` |  |

Also: `WIDTH, PAD, MIN_FEATURE_COVER, MAX_CARDS` 8311, `roundRectPath()` 8315, `graphemes()` 8325, `diamonds()` 8353, `fmtR()` 8357, `height()` 8408, `quoteCredit()` 8505, `wordsIn()` 8700, `modeOf()` 8926.

### My Year in Books: a set of images about one year (10427–14191)

Built only from the loaded log, in this browser.

| Lines | Name | Note |
|---|---|---|
| 10436–10437 | `sharePeriod()` | The period a set of images is for, {kind: "year", y} or {kind: "month", y, m} (m is 0-11), and what it's… |
| 10449 | `shelfKey()` | Genre shelves: a card for one or more Genre, Sub-genre, or Form values, chosen by the reader. |
| 10456–10459 | `threadsKey, THREAD_MAX, THREAD_PER, THREAD_COVERS` | Threads of the year: tags that recur across a year's books. |
| 10460–10472 | `threadPicks()` |  |
| 10476 | `workKey()` | a title, or a series (sameSeries) counted once: ten volumes of one manga are one title |
| 10483–10510 | `threadFacts()` | Every tag on the year's books, with what Threads of the year needs to know about it: its books, how many… |
| 10512–10519 | `inShelf()` |  |
| 10523–10536 | `shelfOptions()` | Genre and Sub-genre values, most books first; then, when asked for, Form values in a group of their own |
| 10537–10544 | `pickToggle()` |  |
| 10548–10556 | `topTier()` | The highest-rated books, in half-point steps so headings read "Rated 4 and up", not "Rated 3.8 and up"… |
| 10558–10577 | `tierNote()` |  |
| 10578–10585 | `spread()` |  |
| 10586–10592 | `readOrder()` |  |
| 10594–10637 | `mybHeader()` |  |
| 10638 | `MYB_BOTTOM` | lowest point for card content, above the footer rule |
| 10639–10663 | `mybFooter()` |  |
| 10671–10675 | `gridMetrics()` | Grids of covers in set images, laid out like the single month or year image: for each number of columns… |
| 10678–10683 | `fitWidth()` | the widest covers for c columns whose grid, as measured by height(w), fits in ah; null if none does |
| 10684–10698 | `gridLayout()` |  |
| 10701–10791 | `gridCovers()` | cols: { only, most } fixes the number of columns, or caps it (The whole shelf's full images are eight across). |
| 10792 | `subSize()` | a stack's volume numbers, under its title |
| 10793–10797 | `coverRow()` |  |
| 10801–10802 | `setBooks()` | A set's books: the finished books the page is showing (its filter applied), less manga and comics when that… |
| 10805–10810 | `setFilterLabel()` | What a set's images say about a filter: its name, or "Selected books" for one that may name a person, unless… |
| 10812–10813 | `setPopKey()` | the choices that change which books are in a set |
| 10816–10853 | `setMetrics()` | Figures for a set's overview, each [value, label, how it's worked out], in the order they're shown. |
| 10857–10870 | `stackPages()` | per: places on each image, or a list of them, one for each image (The whole shelf shares its places out… |
| 10872–10880 | `stackBasis()` | what a set image's notes say about its stacks, if it has any; ratings: whether the image shows them |
| 10886–10911 | `spreadPlaces()` | k places spread evenly through bs, chosen by book, so stacking changes how a chosen book is drawn and never… |
| 10917–11040 | `threadsCard()` | Threads of the year: up to three threads an image, each a tag, by its own name or the reader's, with its… |
| 11046–11048 | `seriesPicksKey, SERIES_MAX, SERIES_PER` | A year in series (optional): up to four series an image, each its books finished this year as a stack… |
| 11061–11073 | `seriesFacts()` |  |
| 11074–11187 | `seriesCard()` |  |
| 11189–11782 | `setCards()` | The images a set can include, for a period and its finished books. |
| 11787–11918 | `matrixCard()` | Gut vs. |
| 11930–12224 | `yearMatrix()` | Gut vs. |
| 12227 | `noteKey()` | Notes typed for My Month or Year in Books, by period ("2026-11", "2026"), kept in this browser (from 1.24.0)… |
| 12234–12304 | `noteLayout` | A note set as large as fits on one image (52 px down to 32), with paragraph breaks kept and long words… |
| 12306–12309 | `setHeaderBottom()` | The height a set image's header takes, with or without a subtitle (headings here are one line) |

Also: `[MYB_W, MYB_H], MYB_PAD` 10431, `mybMode()` 10433, `periodId()` 10438, `setFileBase()` 10439, `setTitle()` 10440, `setPrefsKey()` 10441, `picksKey, PICK_MAX` 10442, `pickedKeys()` 10444, `getShelves()` 10450, `setThreadPicks()` 10473, `subsOf()` 10511, `shelfName()` 10520, `SHELF_FIELD` 10521, `tierHead()` 10557, `gridGap()` 10676, `seriesPicks()` 11049, `setSeriesPicks()` 11053, `avgRating()` 11057, `SET_NOTES` 12228.

**Inside `setCards()`** (11189–11782)

| Lines | Name | Note |
|---|---|---|
| 11191–11197 | `y, fin, n, W, tag, kicker, cards` |  |
| 11199–11273 | `{ … }` | 1. The year |
| 11275–11345 | `{ … }` | 2. Top shelf: your picks if you've made any; otherwise every book at your highest rating. |
| 11347–11403 | `getShelves(y).forEach(…)` | 2b. Genre shelves, the same rules as Top shelf within the chosen genres |
| 11407–11519 | `{ … }` | 3b. Genres, sub-genres and tags (optional, off until chosen): what came up most, as before Threads of the year |
| 11523–11714 | `{ … }` | 4. Month by month: books finished, pages read, and hours listened, on the same twelve months, each headed… |
| 11724–11780 | `{ … }` | 9. The whole shelf, in reading order: last, as the set's appendix, after the story of the year |

#### My Month in Books: The shelf, and A month in numbers (12310–14191)

The same books, figures, and drawing as My Year in Books, for one month.

| Lines | Name | Note |
|---|---|---|
| 12313–12656 | `monthCards()` |  |
| 12660–12686 | `periodWords()` | The words a set's images use for their period, so a card written once reads right for a month or a year. |
| 12690–12955 | `profileCard()` | My reading profile (optional): a closer look at the period's books (format, publication decades, languages)… |
| 12959–13312 | `standoutsCard()` | Standouts (optional): a few books that stood apart in the period, each with the plain fact that sets it… |
| 13314–13353 | `notesCard()` | Notes (optional): the reader's own words, typed in the panel, kept for the session only |
| 13356 | `EXPORT_SNAP` | What a set's images read while they're drawn: the choices as they are now, or, while an export is drawing… |
| 13360–13363 | `setHeading()` | An image's heading: the reader's own, if they've typed one for it, or its usual one |
| 13365–13410 | `mybInit()` |  |
| 13411–13422 | `saveMyb()` |  |
| 13423–13431 | `mybOutputs()` |  |
| 13432–13436 | `async coverImages()` |  |
| 13441–13491 | `async drawMyb()` |  |
| 13494–13525 | `renderHeadingBox()` | The heading box for the image being shown. |
| 13528–13561 | `renderNoteBox()` | The box for the note, shown while the set's notes image is switched on. |
| 13564–13617 | `renderCardOptions()` | Choices for one image (the profile's opt-ins), shown while that image is switched on, with a line saying why… |
| 13618–13729 | `renderMybPanel()` |  |
| 13731–13744 | `pickerHTML()` | Picking books for "My picks" without opening each one: every finished book, highest rated first. |
| 13749 | `THREADS_UI` | Threads of the year's own choices, shown with that image (or in its place when it can't be made without… |
| 13750–13886 | `renderThreadsBox()` |  |
| 13889 | `SERIES_UI` | A year in series' own choices, shown with that image (or in its place when it can't be made without them)… |
| 13890–13955 | `renderSeriesBox()` |  |
| 13959–14049 | `renderShelfEditor()` | Genre shelves: list, add, edit, remove. |
| 14051–14055 | `$("#w-prev").onclick = …` | at either end, focus moves to the other button instead of being lost on one that's turned off |
| 14056–14060 | `$("#w-next").onclick = …` |  |
| 14064–14078 | `exportSnapshot()` | Everything a set export uses, captured when it starts, so changing the dialog while it runs can't mix two… |
| 14080–14091 | `snapKey()` | what a snapshot would make, as text: two snapshots that read the same make the same images |
| 14093–14100 | `inSnapshot()` | runs fn with the snapshot's choices in force; fn must not wait on anything |
| 14101–14117 | `async mybFiles()` |  |
| 14120–14128 | `CRC_T` | A plain ZIP (stored, not compressed: PNGs are compressed already), made in the browser. |
| 14129–14133 | `crc32()` |  |
| 14134–14140 | `zipHeader()` |  |
| 14141–14162 | `async makeZip()` |  |
| 14164–14166 | `mybProgress()` | progress for an export, written only while the dialog it started in is still open |
| 14167–14190 | `$("#share-zip").onclick = …` |  |

Also: `setState()` 13357, `setNotes()` 13358, `ownHeading()` 13364, `drawMybImage()` 13437.

### loading and starting up (14192–14471)

| Lines | Name | Note |
|---|---|---|
| 14197–14227 | `welcome()` |  |

Also: `connSummary()` 14193.

#### sample books: public-domain classics, with an invented reader's ratings and notes (14229–14471)

| Lines | Name | Note |
|---|---|---|
| 14230–14335 | `sampleCSV()` |  |
| 14336–14340 | `loadSample()` |  |
| 14342–14381 | `load()` |  |
| 14383–14385 | `padForBar()` | a control focused with the keyboard is never hidden under the sticky top bar |
| 14387–14393 | `readFile()` |  |
| 14408–14412 | `addEventListener("drop", …)` |  |
| 14413–14428 | `addEventListener("hashchange", …)` |  |
| 14431–14438 | `addEventListener("resize", …)` |  |
| 14440–14469 | `(async () => { … })()` |  |
| 14471 | `window.__wrapup = …` | For the project's tests, which drive the page from outside. |

Also: `rt, lastW` 14429.
