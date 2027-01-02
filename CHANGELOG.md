# Changelog

What changed in each version of Shelfprint. The version in use appears at the bottom of the page.

Shelfprint uses [semantic versioning](https://semver.org): the middle number goes up for new features, and the last number for fixes.

## 1.28.9 — 2027-01-01

Images for a year with only a few ratings. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **"Top 20" means 20 rated books.** When fewer are rated, the single image says how many books it shows, such as "20 of 76," with the rated ones first. Top 10 works the same way. With no ratings, it's still "First 20."
- **Rows with no ratings don't leave a gap for them,** in the single image and My Month in Books.
- **The single image says how many books its average is of,** when some have no rating: "avg 3.4/5 (3 rated)."
- **"Rated 4 and up" only when there's a book below 5 to show.** My top reads looks lower when fewer than three books have your highest rating. If it found none, it still said "Rated 4 and up." Now one five-star book is under My five-star reads, "Rated 5."
- **No "in the order I read them" for one book.**
- **When you rated a book differently each time you read it,** the notes give each rating.

## 1.28.8 — 2027-01-01

Books read more than once in My Year in Books. Your sheet, your saved choices, and the `SETTINGS` block are unchanged. Every read still counts in every total, and still has its own place on The whole shelf.

### Fixed
- **My five-star reads and My top reads show a book once,** marked "Read twice" or "Read 3 times," instead of once for each read. Genre shelves do the same, and so do **Top 10** and **Top 20** on the single image, where the book goes by its highest rated read. **All** still shows every read. Before, this only happened for books you picked yourself.
- **Lists to pick from have one line for each pick.** A book read three times was three identical lines, and ticking one ticked them all. Now it's one line that says "read 3 times." Entries with their own Record IDs are still separate, and say when each was finished. This applies to top picks, the covers in Threads of the year, and your pick in Standouts.
- **A book no longer ties with itself in Standouts.** Reading the year's longest book three times looked like a three-way tie, so the longest read was left out.
- **Threads of the year counts a book once as a title,** even when each read has a Record ID. One book read three times could become a suggested thread on its own.
## 1.28.7 — 2027-01-01

Books without a rating are shown in the order you finished them, not alphabetically. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **Books without a rating are in reading order,** after the rated ones, on a month's page, in the year's month-by-month covers, in the single image, and in My Month in Books. They used to be alphabetical. Books with a month but no End date come after that month's dated books, by title. Rated books keep the order they had.
- **A book without a rating has no rank number,** on a month's page or in the single image. When no book is rated, **Rank numbers** is off.
- **A year without ratings isn't called a "Top 20."** The single image says "First 20," and the note below it says why.
- **Larger covers when nothing is rated.** The single image and the month's shelf no longer leave room for ratings that aren't there.
## 1.28.6 — 2027-01-01

Copying covers to the Found covers tab puts each cover on the right book. Your sheet, your saved choices, and the `SETTINGS` block are unchanged, and the template doesn't need updating.

### Fixed
- **Rows from an older, longer list no longer win.** The copied list now clears the rest of the Found covers tab. Before, leftover rows stayed below it, and your sheet used those covers instead.
- **Two different books with the same title no longer get one cover.** Without Record IDs, your sheet matches by title alone, so these are left out of the list and named in Settings, with what to do about them.
- **A book logged more than once is in the list once,** and the count is of books.
- **A title that starts with a quotation mark** no longer runs into the cells after it when pasted.
- **Settings says what the list leaves out:** covers you chose for rows that already have a different Cover URL, since the Cover URL always wins. It also says where to paste, that the order doesn't matter, and when your file has no Found cover column.
- **The footer counts books you picked a cover for, not entries.** One cover for a book logged three times said "3 covers." **Copy link** now says how many rows need the link.
- **A book logged more than once is looked up once,** not once for each entry.
## 1.28.5 — 2027-01-01

Covers that show on the page but can't go into an image: a better cover when your sheet has one, and a plain reason when it doesn't. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **A chosen cover that can't be copied gives way to your sheet's.** If a cover you pasted on the page is on a site that won't let it be copied into an image, images now use that row's Cover URL, or its Found cover, and say so. Before, the book got a title card even when your sheet had a link that works. The page still shows the cover you chose.
- **Images say which books have title cards, and why.** The line under My Year in Books and My Month in Books gave only a number. All three kinds of image now name the books and the site, and say what to try. The book's details say it too, once an image has been made.
- **The share-image fallback isn't promised to work.** Some sites, such as Books-A-Million, refuse it. When it's already on and was refused, the page says to use a link from another site.
- **Amazon links by ISBN** (`/images/P/…`) keep their full size in images. They came out smaller.

## 1.28.4 — 2027-01-01

A cover you choose shows on every entry for that book. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **Pasting a cover link updates every entry for a book logged more than once,** such as a reread, right away, on the page and in images. Before, only the entry you had open changed, and the others kept the old cover until the page was reloaded. Going back to the original cover works the same way. No Record ID is needed; rows with different Record IDs still keep their own covers.

## 1.28.3 — 2026-12-29

Less crowded shelves for big months in My Month in Books. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Changed
- **The shelf continues onto another image above 18 places,** instead of 21. A stack is one place. The single image still shows the whole month at once.

### Fixed
- **Higher rated books never get smaller covers than lower rated ones.** When the shelf took two images, the first could have more books and so smaller covers. Now the first has fewer when the numbers aren't even: 21 are 10 and 11.

## 1.28.2 — 2026-12-29

Better cover grids in My Month in Books, My Year in Books, and the single image. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **No more lone book on the last row.** Books are shared out evenly over the rows, in the same order as before: 15 are 5, 5, and 5, not 7, 7, and 1, and 13 are 5, 4, and 4.
- **Larger covers in full months.** When height is what limits the covers, titles run a little wider than their covers, in slightly smaller type if that helps, so they take fewer lines and leave more room for covers. Titles are also cut short less often.
- **Rows no longer hold space nothing uses,** such as a line for volume numbers under a title that has none.

## 1.28.1 — 2026-12-21

Faster long book cards, images that no longer wait forever for a cover, and small display fixes. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **Long-form cards are about 10 times faster to make.** A 1,200-word review froze the page for about 3 seconds each time anything changed; it now takes about 0.3. The cards themselves are the same.
- **One slow cover no longer blocks an image.** An image waits about 10 seconds for covers that aren't arriving or are still being looked up, then shows title cards for those books, says so, and updates itself when they come. If a cover's host never answers, the Found cover or the share-image fallback gets its turn, and otherwise the page says the host isn't answering. **Download all (ZIP)** and **Share all…** say when a cover didn't load in time.
- **"(latest)" isn't given to a book with only a month** when another book was finished that month, since the page can't know which came last.
- **Show which,** in the footer's line about picked covers, keeps keyboard focus.
- **Accents in file names survive inside a ZIP of book cards.**
- **Copied Found covers carry your own date.** In the evening, they could carry tomorrow's.
- **Series numbers:** 0.5 and 1.5 are no longer shown as "0.5–1.5," and a book numbered 0 shows its number.
- **A book with no author** no longer has an empty button in its details, and isn't announced as "by" nobody.
- **Settings' status timer** stops when Settings closes.

## 1.28.0 — 2026-12-21

A way to remove everything the page has saved, and fixes to loading and saving your log. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Added
- **Forget everything.** **Forget the saved data**, at the bottom of the page, now says what stays (your notes, picks, shelves, picked covers, and Settings) and has a second choice that removes those too. It asks once more first, because they can't be brought back. It also says when a published sheet will load again.

### Fixed
- **A log too big for your browser to save is no longer mixed up with the last one.** The page said it was saved, and the next visit showed the old books under the new file's name. Now it says the log couldn't be saved and what opens next time, and the earlier log keeps its own name.
- **A file that can't be read no longer closes the log you had open.** A notice names the file and says what went wrong. A folder, or a file that has been moved, gets the same notice; before, nothing happened.
- **A published link that answers with something else, such as a sign-in page,** no longer hides the copy saved in your browser. The page shows that copy, marked **Not up to date**, and Settings says "Couldn't load that link" instead of "Loaded."
- **The Not up to date notice goes away** when you open a file yourself, and a published sheet loaded over the sample books isn't labeled as samples.
- **A column name is always shown as text.** One containing HTML could run as code in the table, which mattered if you opened a log someone else made. Names with quotation marks no longer break sorting, and neither do names the page uses itself, such as Pace.

## 1.27.3 — 2026-12-21

Fixes to how the page reads your sheet: books it left out or misread without saying so. Your saved choices and the `SETTINGS` block are unchanged.

### Fixed
- **Books with a year but no month are on the year page.** The whole year ends with a **No month** row for them. The average under Month by month counts only books with a month, and the line says how many have none.
- **A row with only a Title and a Year read counts as finished** when its Status is blank or the sheet has no Status column. Before, it was left out without a mention.
- **Dates in words are read exactly, or reported.** "March 2026" counts in March without a made-up day. "Spring 2026" was read as January 1, and "30 February 2026" as March 2. Both are now under Check your sheet.
- **Numbers with words around them are read whole.** "45 min" of audio was 45 hours, and "10h 30m" was 10. Those now read correctly, as do 4½, 4/5, ★★★★½, "85k" words, a speed of 150%, and "700 BCE". What isn't clear, such as "300-350" pages, is reported and treated as blank.
- **Audiobook lengths from LibreOffice are right.** Its CSV can write a 15:00 length as "3:00 PM" and a 0:45 one as "12:45 AM", which the page read as 3 hours and 12.75. If you use the LibreOffice template, your listening totals may change.
- **A rating matrix with your own column names stays** when scores use decimal commas or a cell holds a stray word. Before, either one took the whole matrix off the page.
- **"n/a" or a dash in a number or date column is the same as blank.**
- **Accents survive in a CSV that isn't saved as UTF-8,** such as Excel's plain CSV on Windows. Check your sheet says how the file was read.

### Changed
- **Check your sheet** names the column and shows what's in the cell for matrix scores, and has a new line for lengths, speeds, and percents the page can't read.

## 1.27.2 — 2026-12-21

Fixes to My Year in Books and My Month in Books: saved choices, Share all, and what the notes say. Your sheet and the `SETTINGS` block are unchanged.

### Fixed
- **Author gender and BIPOC authors show the right setting for each year.** With more than one year in your log, their boxes could keep another year's setting, so one could look off while it was on the image. The other options for an image did the same, and Standouts' pick menu could list the books of an earlier filter.
- **Picks that no longer match a book don't use up places.** After you added Record IDs or changed titles, old top picks still counted toward the 10, with no way to clear them. They're kept, in case the books come back, but new picks go ahead of them.
- **The threads and series lists say "Suggested" when that's what is shown,** instead of "Your threads," and unticking one works. Threads and series you picked that a filter's books don't have are counted, mentioned, and kept.
- **Renaming a thread or a genre shelf during Share all** no longer offers the images with the old name. When Share all is set aside because something changed, its status line no longer stays on "Making image…", and focus stays in the box you're typing in.
- **Download, Copy, Share, and ZIP wait while a thread's name is typed,** as they do for a heading.
- **What the notes say:** a note for a month or year is kept in this browser (its description still said it wasn't); Standouts' note follows the box that hides your listening speed; The year counts the books you picked rather than the places they take; and a profile with one section doesn't mention a numbers image that a year doesn't have.
- **The status line** counts only the covers drawn when volumes are stacked, and "Copied" always gives way to the line for the image on screen.

## 1.27.1 — 2026-12-21

Fixes to cover lookup. Your sheet, your saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **Switching cover lookup off stops it at once.** Before, books already waiting in line were still sent to Open Library after the switch was off, for up to a minute or more with a long log. The same goes for **Also try Google Books**, and for loading another file or going back to the start during a lookup.
- **Changing another setting doesn't start a lookup over.** Switching the web font or the share-image fallback while covers were being found sent every unfinished search again, and Settings counted some covers more than once.

### Changed
- **Lookups keep to Open Library's limits:** one search a second (it was about three), and no more than 90 covers by ISBN in five minutes. Past that, a book is searched for by title and author. The first lookup of a long log takes longer; covers already found are still remembered.

## 1.27.0 — 2026-12-14

### Added
- **A recently finished book beside a book you're reading** ("Finished / Up next"). On a card for a book you're reading or have paused, in Cover feature, the list beside the cover offers your 10 most recent finishes, newest first, the newest marked "(latest)". Its caption says when you finished it ("Finished November 30," or "Finished in November" with only a month), and **Show its rating** works as for an earlier book. A book in a series gets both lists, as **Earlier in the series** and **Recently finished**, under **Book beside this one**. Nothing is shown until you choose, and the choice isn't saved.
- **A "Finished → Starting" top line** for a card with a recently finished book beside it. For a book you're reading, it becomes the top line when you choose a recently finished book, unless you've already chosen a top line on that card, and the top line from Status comes back if you choose an earlier book in the series or none. It's in the top line list for any book in progress.
- **A larger arrow** between the book beside this one and its cover, for an earlier book in the series too: drawn rather than set in type, so it's longer and less faint. The space between the covers is a little wider, which costs them about 2% of their height when the card's width limits them.

### Fixed
- **Progress set back to 0 takes the bar off,** as an empty box does, instead of showing "0% through." (On a phone, the number keyboard's stepper stops at 0, so there was no easy way to remove it.)

## 1.26.1 — 2026-12-14

A fix to the spreadsheet template. The page is unchanged, and so are your saved choices and the `SETTINGS` block.

### Fixed
- **Rows added at the top of a tab are counted.** In earlier copies of the template, inserting rows at the first row of the Reading Log (row 3), the TBR (row 4), the Series tab (row 3), or Found covers (row 2), as you might when adding older books above this year's, moved some helper ranges down past the new rows. Nothing showed an error, but those rows were left out: the Series tab's Last read # ignored them, the checks for titles logged twice, Record IDs, series missing from the Series tab, and TBR books not ticked Started? skipped them, and How I found it and Recommended by on the Reading Log didn't look them up on the TBR. Those ranges now start at a fixed row that inserting can't move. Inserting rows lower down, and deleting rows, already worked and still do. No columns changed.

If you copied the template before this version and have only added rows at the bottom, nothing is wrong with your sheet. To make it safe to insert rows at the top, or to repair a sheet where you already did, follow the steps under "Books added at the top of a tab are left out" in the README's Troubleshooting.

## 1.26.0 — 2026-12-14

### Changed
- **The whole shelf shares its covers evenly between images.** Past 60, covers still go eight across, up to six rows an image, but the rows are divided evenly, so 112 covers are 40, 40, and 32 instead of 48, 48, and 16, and the last image isn't left mostly empty. The covers are the same size as before.

### Fixed
- **Standouts doesn't leave one word alone on a line** when the line above can spare one: "5 books / this year," not "5 books this / year."

## 1.25.0 — 2026-12-14

### Changed
- **Threads of the year shows up to four covers a thread,** one per title or series, and you can choose up to four. When a thread on an image has four, every thread on that image is spaced for four, from under its name to the margin. When none does, the image keeps the spacing for three.

## 1.24.0 — 2026-12-13

Notes are kept, and a month's Gut vs. rubric speaks like the year's. Your sheet and the `SETTINGS` block are unchanged.

### Changed
- **Notes from my reading life (a month) and Notes from my reading year are kept in your browser,** for that month or year, until you clear the box. Before, a note was gone when the page closed. It still isn't saved in your sheet, and it isn't sent anywhere.
- **A month's Gut vs. rubric uses the year's words and one decimal:** "My five scoring criteria across 6 books," "Highest rubric score," "Gut above rubric," "My rating: 5.0" and "Rubric score: 4.0." The notes still name the Matrix Average column. What's chosen and how ties work are unchanged.

## 1.23.0 — 2026-12-13

My Year in Books can include **A year in series**. Your sheet and the `SETTINGS` block are unchanged.

### Added
- **A year in series** *(optional, off until you tick it)*: up to four series an image, each its books finished that year as a stack (whether or not stacking is on), with its authors, the books or volumes read ("Books 1–2, 4," gaps shown), their ratings in series order ("Rated 5 · 4 · 1 not rated," or "Rated 4 each"), and pages read and hours listened, never added together ("300 pages · 8 hours listened · 1 without a page count").
  - **Suggested:** the four series with the most books finished that year, at least two each, ties going to the higher average rating, then the name. Every series counts, novels as much as manga.
  - **Your own series,** as with threads: tick them in the panel under the list, up to eight (more than four are shared between two images). **Show series with one book this year** offers the rest. Kept for each year.

## 1.22.0 — 2026-12-13

My Year in Books has **Threads of the year** in place of Genres and tags: the subjects that recur across your year, suggested from your Tags or picked and named by you. Your sheet and the `SETTINGS` block are unchanged.

### Added
- **Threads of the year** shows up to three threads, each a tag with its number of books and up to three covers.
  - **Suggestions** come from tags on at least three books or 3% of the year's (five in a year of 138), whichever is more, from at least three different titles or series, so volumes of one series don't make a thread on their own. The three on the most titles or series are suggested, leaving out a tag that's also a Genre, Sub-genre, or Form value in your log, and one with more than half its books in a thread already suggested.
  - **Your own threads,** as with top picks: tick tags in the panel under the list, up to six (more than three are shared between two images). **Show tags below the minimum** offers every tag on two or more books.
  - **Name each thread** ("The making of civilizations" for Utopia), and **choose its covers,** up to three. Otherwise its covers are its highest-rated books, one per title or series, in reading order; a series that stacks shows the thread's volumes as a stack.
  - Threads are kept for each year.

### Changed
- **Genres and tags is optional,** off until you tick it, and listed after Threads of the year. In a set you saved before, Threads of the year takes its place (on or off as it was), and a heading you typed for Genres and tags stays with Genres and tags.

## 1.21.1 — 2026-12-13

### Fixed
- **Stacking no longer changes which books are on The year.** Its six covers (without picks of your own) are six books spread evenly through your top reads, chosen as if nothing stacked; a chosen book in a stacked series is then drawn as that series' stack. Before, stacking made the list shorter first, so ticking **Stack other books in the same series** could swap one cover for its neighbor (*The Empress of Salt and Fortune* for *11/22/63*). When two chosen books fall in one stack, the freed place goes to the book furthest from the others, so there are still six.

## 1.21.0 — 2026-12-13

My Year in Books' Month by month shows more than the book count, and says when the year isn't over. Your sheet and the `SETTINGS` block are unchanged.

### Changed
- **Month by month is three charts on the same months,** each headed with its total: "BOOKS FINISHED · 138," "PAGES READ · 16,267," and "HOURS LISTENED · 736." Pages are the print and ebook books' Page count; hours are at your listening speed, as on The year. A chart is left out when the year has no pages or no audiobooks.
- **The line under the heading gives the period,** "January 1 to December 31," in place of the busiest month.
- **The bars are narrower,** about a third of each month's width, in the same ink as the numbers, so the charts sit more lightly on the page.
- **Manga and comics have their own color** in books finished and pages read, with a legend for both. Tick **Count manga and comics with other books** under the list for one color.
- **A year that isn't over is shown as one.** By the date on your device, the period ends today ("January 1 to December 13"), the month under way is lighter, outlined, and marked "so far," and the months still to come are left empty rather than shown as zero. The year says "I've finished 138 books so far."

## 1.20.0 — 2026-12-13

Volumes of one series stack in My Year in Books and on the year image, as they do for a month. Your sheet and the `SETTINGS` block are unchanged.

### Added
- **Stacking in the year:** The year's covers, your top reads or picks, genre shelves, The whole shelf, and the year image. The same two choices as the month (manga and comics, and other series), remembered once for both.
  - **A stack holds only the books on its image.** Top reads stacks just the volumes that made it, and The whole shelf stacks every volume. The year image's top 10 or 20 counts places, so a stack is one of the ten, holding only the volumes ranked ahead of the eleventh place.
- **The year's most-read series, when three series tie,** shows each as a small stack of its books this year, above their names. Before, it was words alone.

### Changed
- **A stack puts a cover in front of title cards.** The front is the last finished book whose cover loaded, so a series where only Vol. 1 has a cover shows Vol. 1 in front rather than a title card. A title card is in front only when no book in the stack has a cover. Months and years alike.
- **"Take 1 place,"** not "1 places," in the status line under the preview.

## 1.19.0 — 2026-12-13

Volumes of one series can stack on a month's covers. Your sheet and the `SETTINGS` block are unchanged, and My Year in Books' covers are the same as before.

### Added
- **Stacking volumes of a series** on the month image and My Month in Books' shelf. Books of one series finished in the month take one place: the last finished in front at full size, up to two earlier covers peeking out above and beside it, and a count ("×3"). Under it, the series name and the numbers read ("Vols. 1–3"), and the ratings: diamonds when they're all the same, otherwise each one ("4 · 4.5 · 5"), or the range past four ("3.5–5"). Every book still counts in every figure, and a volume read twice is in the stack twice.
  - **Manga and comics stack to start with;** novels and other series stack only when you tick **Stack other books in the same series**. Each choice is offered only when the month has something to stack, and is remembered.
  - **Rank numbers are off** while there's a stack, and the status line under the preview says how many books are in stacks and how many places they take.

### Changed
- **The year's most-read series names all three when three series tie,** in words without a cover ("Newford, Terra Ignota, and Dungeon Crawler Carl · 4 books each this year"). Before, the spot was left out. Four or more tied still leave it out.

## 1.18.0 — 2026-12-12

My Year in Books' Gut vs. rubric says more about a year than a month can, over two images. Your sheet and the `SETTINGS` block are unchanged, and My Month in Books' Gut vs. rubric is the same as before.

### Changed
- **Gut vs. rubric for a year leads with the comparison its title promises,** and says what's compared: "Comparing my overall ratings with my five scoring criteria" (counted from your own matrix columns). It sets **your average overall rating, out of 5, beside your average rubric score**, across the books with both, and shows **how often your rating was higher, the same, or lower**. "The same" is exact: a rating of 4 against a Matrix Average of 3.96 counts as higher, though both show as 4.0. Percentages are whole numbers that add up to 100. "My five scoring criteria," your average on each, and the highest rubric score follow.
- **Scores on both images show one decimal,** and say which is which: "Rating 4.0 · Rubric 3.5."
- **A subtitle too long for its line is set a little smaller,** down to 24 px from 28, before anything is cut off.

### Added
- **When gut and rubric disagree,** a new image in My Year in Books, right after Gut vs. rubric. "Where my overall ratings and rubric scores differed most": the books rated furthest **above** their rubric scores ("Gut above rubric") and furthest **below** ("Gut below rubric"), each with how far ("+0.8," "−0.7"), when a book is half a point or more off. Before, the year showed only one side, on the Gut vs. rubric image.
  - **Ties are shown, not hidden.** Books exactly the same distance off are all shown: one large with its title and both scores; two or three side by side; four to six as a row of small covers; seven or more counted ("8 books tied, each rated 1.0 above its rubric score"). Before, three or more tied books meant none was shown.
  - In a set you've saved, it joins right after Gut vs. rubric. It isn't offered when no book is half a point or more off.

## 1.17.0 — 2026-12-12

Three of My Month in Books' images come to My Year in Books, and The whole shelf becomes the set's appendix. Your sheet and the `SETTINGS` block are unchanged.

### Added
- **My reading profile, Standouts, and Notes from my reading year** can be added to My Year in Books. They're off until you tick them in the list of images, after the year's own.
  - **My reading profile** has more room in a year: each list shows up to eight rows before adding the rest together (five in a month), so every format and more publication decades get their own rows. Its rows close up so all three sections fit on one image.
  - **Standouts** offers **your pick of the year**, kept for that year only and apart from any month's pick. In place of "Furthest into a series," which says little about a year, it names your **most-read series**: the series with the most books finished that year, at least three, with its latest book's cover. Two series with the most share the spot; three or more, and it's left out. A month's Standouts are unchanged.
  - **Notes from my reading year** works like a month's notes: typed in the box under the list, kept only while the page is open, for that year alone.

### Changed
- **The whole shelf comes last in My Year in Books,** after the images that tell the story of the year. Images new to the list join before it. If you've moved it elsewhere, it stays where you put it.
- **The whole shelf's images are full grids.** Up to 60 books still fit on one image. Past that, each image holds 48 covers, eight across and six down, a little larger than before, and the last image shares out the rest evenly across its rows. Before, the books were split evenly, so 137 books made three images of 46 with one book alone on the last row.

## 1.16.3 — 2026-12-11

One series, everywhere on the page. Your saved choices and the `SETTINGS` block are unchanged, and no columns changed.

### Changed
- **Books are in the same series when their Series is the same, ignoring capitals, accents, and spacing, whoever wrote them.** The page used three slightly different rules: the year's Series section matched the Series exactly as written, a card's earlier books in the series also needed the same author, and the most kindred pair ignored only capitals. All three now use this one.
- **The year's Series section** lists a series written two ways ("The Expanse" and "the expanse") once, named the way most of its books write it, and its filter finds every book in it. A series by two authors names both; by more, it says how many ("3 authors").
- **A card's earlier books in the series** now include books by other authors in the same series, as for a comic with several writers. Each is listed with its author's name. Another author's book with the same title counts as a book of its own, not a second reading.
- **"The one before"** is no longer picked when two books share the nearest Series number. Both are offered, and neither is called "the one before."

## 1.16.2 — 2026-12-08

### Fixed
- **The template's Fields tab no longer says the TBR is used for matching.** Nothing reads the TBR's Author, Genre, Form, Tags, ISBN, or Cover URL, and the Shelfprint page reads only the Reading Log. Those rows said "Matching," "covers," or "Exact cover," and Tags said "They improve matching."
  - Author, Genre, Form, and Tags are now for "Finding books on your list." Tags suggests a setting (Ireland) or a theme, and filtering the column to find them later.
  - ISBN and Cover URL are for "Copying to the log": copy them to the Reading Log when you start a book, for an exact cover.
  - The TBR's introduction says the page reads only the Reading Log, so the TBR is for you, and for the Reading Log and Series tab, which look up a few of its columns.
  - The template's columns and formulas are unchanged. A copy made from an earlier template works as it is; only its Fields tab has the old wording.

## 1.16.1 — 2026-12-08

### Fixed
- **Short titles keep their volume.** Grids, charts, and images use a title without its subtitle, which also dropped a volume that came after it: *7th Time Loop: The Villainess Enjoys a Carefree Life Married to her Worst Enemy!, Vol 2* was "7th Time Loop," the same as Vol 1. It's now "7th Time Loop, Vol 2." A volume is "Vol.", "Vol", "Volume", "Book", or "#" and a number of up to three digits, as in the Series check.
- **Short titles stay whole when there's room.** A title of 40 characters or fewer is shown whole, subtitle and all: *D: Heavy Water* instead of "D," and *Mistborn: The Final Empire*. A longer title is never cut down to one or two characters either.
- **A title cut at three lines under a cover keeps its volume.** The cut comes in the middle instead of at the end, so two volumes of one series don't look the same: "…Wasn't a…, Vol. 1." The same goes for titles shortened in the page's charts.

## 1.16.0 — 2026-12-06

A gentle check for a missing Series, on the page and in the spreadsheet template. Your saved choices and the `SETTINGS` block are unchanged, and no columns changed.

### Added
- **A title that looks like a volume, with no Series,** is listed under **Check your sheet** and on the template's **Checks** tab: "Titles that look like a volume (Vol. 2, Book 3, #4), with no Series." A title counts when "Vol.", "Vol", "Volume", "Book", or "#" comes just before a number of up to three digits (*Vol. 2*, *Vol.2*, *Volume 3*, *Book 0.5*, *#4*); "Part 2", *Book II*, *Book 1984*, and *Notebook 3* don't. It's an advisory: nothing is filled in, and a book that isn't part of a series can stay as it is. A book's Series lets its card show the earlier books in it.
  - The page and the Checks tab use the same rule, step for step, so they list the same books. The page checks only when your sheet has a Series column.
  - In the template, the check is row 29 of the Checks tab, worked out in two new columns (GM and GN) on the hidden `_ChecksData` tab. It works with deleted rows, like the other checks.

If you copied the template before this version, your sheet works as it is. The check is only on the page until you copy the template again.

## 1.15.9 — 2026-12-06

### Fixed
- **Long-form with no text** no longer stays on "Making the card…" with the buttons greyed out. A card with no text (Text to share set to None, or a book with nothing in Freeform thoughts) can switch to Long-form, and makes one card: the book, and whatever goes at the end. The status says so. No quotation mark or credit is drawn without words.

## 1.15.8 — 2026-12-05

Keyboard and screen readers: focus goes somewhere useful after every action, and every control and chart mark has a name. From the stage 4 review (Pass D).

### Fixed
- **Focus no longer drops to the top of the page after a filter, a month, or a link.** After a filter, focus goes to the "Showing only books…" line, which a screen reader reads out. After a month or the year picker, focus stays on it, so the arrow keys in the year picker move year by year again. Clear filter, Dismiss, and ← All of [year] move focus to the view's heading.
- **Back undoes one step at a time, newest first.** After a filter and then a month, Back returns to the filtered year, and then clears the filter. A filter picked inside a book's details, or before you loaded another file, no longer leaves Back stuck or skips a step.
- **The Settings dialog keeps Tab inside it.** Shift+Tab from Close and Tab from the last control showing used to stop or leave the dialog, because of controls inside the closed Advanced section.
- **Parts that update on a timer keep focus.** The cover notice and Settings' lookup status no longer take focus away from their buttons every second, or repeat themselves to a screen reader when nothing changed.
- **The cover notice says why covers are waiting.** It says services asked the page to pause only when one did; when requests just went unanswered, it says covers couldn't be fetched and the page tries again. Settings says the page uses the other service meanwhile only when one is on and not paused.
- **The cover notice is shorter on phones,** and the page leaves room under it, so it no longer covers the links at the bottom.
- **Focus moves on when a button turns off or goes away:** Next on the last image moves to Previous (and back), Download all (ZIP) returns to its button, Restore the usual images and order moves to the list, and a one-click fix on a book card moves to Download.
- **A screen reader is told about** the image dialog's status line, a file that couldn't be read, and the book you move to with the arrow keys.
- **Every chart control has a name.** The matrix heatmap is one keyboard stop per row, named with all of its scores, instead of 72 unnamed stops. Gut vs. rubric's rows, and marks that only show details, are named; the two charts of where your copies came from and how you found them are named; and a focused bar's details are read as its description.
- **The table sorts from the keyboard.** Its column headings are buttons, and focus stays on the column you sorted.
- **A focused control is never hidden under the bar at the top.**
- **The view buttons, the image's layout choice, the active filter, and the book card you're on** are marked for screen readers, not only by color. Keys pressed while composing Japanese or Chinese text go to the input method, not to the page. The page behind a dialog is left out until it closes, and an image's position at the top of My Year in Books wraps instead of being cut off on a phone.

### Changed
- **Forget the saved data asks first.** One tap used to delete your saved log right away.

## 1.15.7 — 2026-12-04

Layout and drawing: nothing runs off an image, and words are drawn whole and in reading order. From the stage 4 review (Pass C).

### Fixed
- **A big year with All fits, or All is off.** With 115 books or more (Square), 145 (Post 4:5), or 185 (Story), covers on the year image used to run under the footer and off the bottom. All is now offered only in the sizes where every cover fits, and the image moves to one that does. When none does, it shows your top 20 in the size you chose, and says that My Year in Books' whole shelf has every book.
- **Right-to-left text on book cards reads in order.** Hebrew, Arabic, Persian, and Urdu were drawn in reverse word order. A paragraph that starts in a right-to-left script is now set from the right margin, and a right-to-left phrase inside an English review keeps its order. Quotation credits too.
- **Titles with no spaces stay in their column.** Japanese and Chinese titles, and long compound words, break between characters instead of running into the next title or off the image. Title cards for books without a cover break them too, instead of setting them very small.
- **Headings you type are drawn whole.** A long heading, or a shelf name with ", continued", is set smaller instead of being shortened with "…".
- **A Square book card can't be saved with the matrix over the cover.** With the matrix and three rows of tags, the band reached the cover. Now the card says it doesn't fit and offers its fixes, as for other overlaps.
- **Names from your sheet are drawn whole on images:** matrix categories on book cards and Gut vs. rubric, author gender and other rows on My reading profile, a filter's name in the top line, tags, genres, and Standouts' lines. They're set smaller, or a little narrower when that isn't enough.
- **A long name or handle stays inside the margins** on the month or year image and on My Year and My Month in Books, and the thread line beside it is no longer cut. Book cards set it smaller instead of shortening it.

## 1.15.6 — 2026-12-04

Exports and image state: every export matches the choices it started with, and closed dialogs keep nothing. From the stage 4 review (Pass A).

### Fixed
- **Share all is never offered for images made before the books on them changed.** Picking a top read or saving a genre shelf while the images were being made used to leave the old set ready to share.
- **Download all (ZIP) is off while a heading or note you've typed isn't applied yet,** like Download and Copy, so a ZIP can't leave out a new note or keep the old heading.
- **Download this image (and Download this card) names the file at the click.** A quick Next used to give image 1 image 2's name.
- **A ZIP or Share all reports only in its own dialog.** Closing the dialog while it runs lets it finish quietly. It no longer writes into the next month's dialog or holds that dialog's ZIP button off.
- **Choosing One image while Share all is getting images ready** leaves the button reading Share…, and shares the one image.
- **The heading box shows this year's heading** when a year's set opens, not the last one typed for another year.
- **Words typed for a book card stay with that read.** A reread of the same book is another card, and no longer starts with the earlier read's words.
- **Try cover through proxy reports only on the card it was tried for,** not on the next book's card.
- **A Long-form card set isn't drawn after its dialog closes.** Typing in Edit for card and closing at once used to make the whole set anyway, and keep it.
- **Downloads leave time to answer the browser's prompt.** The file is kept for two minutes instead of four seconds, for Safari on iPhone, which asks before it downloads.
- **Closed dialogs let go** of their preview, PNG, a set made ready to share, and images chosen from your device.
- **Set exports wait for the typeface,** so a ZIP or Share all started just after the dialog opens isn't partly in a fallback font.

### Changed
- **The month and year images remember their size and look** (Paper or Ink), as book cards do. The look is shared by the one image and both sets.

## 1.15.5 — 2026-12-04

Wording. From the stage 4 review (Pass B), which this finishes.

### Fixed
- **Listening under an hour is said in minutes** on the year and month pages' audio tile and on the month or year image ("20 minutes of audio", not "0 hours of audio"). One hour is "1 hour."
- **"1 of them has a speed other than 1×"** in My month in numbers' notes, not "have."

The BIPOC row on Who you read is unchanged: there, Bipoc author? is a yes-or-no box, so "1 of 4 · 25%" stands. My reading profile still counts books marked, with no percentage.

## 1.15.4 — 2026-12-04

Notes and ties: no hidden tiebreaks, and the notes under each image say what was left out. Your sheet, saved choices, and the `SETTINGS` block are unchanged. From the stage 4 review (Pass B).

### Fixed
- **Ties are said, not quietly broken.** Where one book, month, or tag is named and others tie with it, two tied are both named, and when three or more tie, none is named.
  - **Gut vs. rubric** (My Year and My Month in Books): a book tied for furthest above (or below) its matrix average is named under the featured one ("Tied with …"). When three or more tie, none is featured, and the image says which books tie. Gaps are compared as rounded.
  - **The one image's thread:** two tags tied for the most books are both named ("Threads of the month: Apples and Zebras"), and the tag keeps your capitals instead of being lower-cased.
  - **The year page:** the busiest month tile appears only when one month has more books than every other, and best-rated only when no other month rounds to the same average. In Highs, lows, and outliers, a fact shared by two books says "tied with …", and one shared by three or more is left out.
- **The notes say what was left out:**
  - Genre lists cut at a tie say so, and how many more genres had the same count ("1 more genre with 1 book isn't shown"). Ties are in alphabetical order, as the notes now say for genres too.
  - Pages and listening notes count the books without a Page count or Audio length ("2 of 3 print or ebook books; 1 has no Page count").
  - With manga or comics left out of a set, every image's notes say so, not only the status line.
  - The year's note gives the December rule: a book with Month read December and an End date in January counts in December's year.
- **A filter that may name a person stays out of the notes** too ("Selected books"), as it does on the images and the status line, until Show "…" is ticked.
- "1 books" on the busiest month tile is "1 book."

## 1.15.3 — 2026-12-02

Reading the sheet: the page reads more sheets as they're written, and says what it couldn't read instead of guessing. Your saved choices and the `SETTINGS` block are unchanged. From the stage 4 review (Pass B).

### Fixed
- **A CSV with semicolons between fields loads.** Excel saves "CSV" that way where the comma is the decimal mark, as in much of Europe, and the page used to say the file had no Title column. Its decimal commas are read as decimals, and "1.234" as a thousand and more.
- **Decimal commas are read as decimals** in ratings, matrix scores, Listening speed, and Audio length, so a Rating of "4,5" is 4.5, not 45, and a speed of "1,5x" is 1.5×. In page and word counts, a comma still separates thousands.
- **Dates like 05/03/2026 are read the way your sheet writes them.** The page looks for dates that can be read only one way (13/03 is day/month; 03/13 is month/day) and reads the rest to match. When nothing in the sheet settles it, they're read as month/day, as before, and Check your sheet says which dates that touched. A date that doesn't fit the rest of the sheet is reported.
- **A date that doesn't exist isn't turned into another one.** 2026-02-30 used to count in March, and 2026-13-05 in January of the next year. Now it's reported and treated as blank. Dates written 05.03.2026 or 05-03-2026 also work.
- **An End date of just a year and month (2026-03), or a year, counts in that month or year in every time zone.** Before, in the Americas, it counted a month or a year early.
- **A Status the page doesn't know isn't guessed.** "Unfinished" and "Not finished" used to count as finished books, and "Listening" disappeared. Now any status other than Finished, Reading, DNF, Paused, or a plain wording of them (Read, Currently reading, Did not finish, On hold, and a few more) is reported, and that book isn't counted.
- **A Rating outside 0.5 to 5 is left out and reported,** as matrix scores already were, instead of going into every average ("16.3/5 average").
- **Publication years before 1000 count.** My reading profile and Standouts used to leave them out and call a later book the oldest. A year before 1 is written -700 and shown as "700 BCE." A year the page can't use, such as 0 or one after next year, is reported.
- **An End date before the Start date** isn't counted as a one-day read. It's reported, with where the book counts, and left out of days to read. So is a Days to read below 0.
- **A Month read given as a number (1 to 12) is read as that month,** and one the page can't read is reported, instead of being ignored.
- **Check your sheet says where a book counts** when its Month read doesn't match its End date ("counts in January 2025").

## 1.15.2 — 2026-11-29

Lighter image-making, especially for Long-form cards at Double. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and every image is the same as before.

### Fixed
- **Download all (ZIP) and Share for a Long-form set wait until every card is ready.** Before, they came on before the set's PNGs were made, so a quick click could do nothing, or share only one card. While the set is being got ready, the dialog says so.
- **A card that can't be made into a PNG is said, not skipped.** The set can't be zipped or shared until a change makes it work, instead of an incomplete set going out.

### Changed
- **Long-form thumbnails are drawn small.** Each thumbnail used to be a full-size PNG of its card, made just to show it 64 px wide; for a nine-card Story set at Double, that was about 47 MB of image data for the row of thumbnails alone. Now it's about 0.6 MB.
- **A set's PNGs are made one at a time,** and a newer change stops an older set partway, instead of all of them at once.
- **Memory goes back sooner:** each image in My Year in Books or My Month in Books is let go once it's a PNG; a card set's pages are let go when it's redrawn, when another book's card opens, or when the dialog closes; and a ZIP is made from the PNGs as they are, without a second copy of each.
- **Checks that are only measured run at Standard size,** whatever the resolution: the suggested fixes for a card that can't be saved, and the measuring behind centering a Standard card. The results are the same; at Double it's a quarter of the work.

## 1.15.1 — 2026-11-29

Exports that match what you chose. Your sheet, saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **A set of images is made with the choices you had when you started it.** Download all (ZIP) and Share all in My Year in Books and My Month in Books now capture everything when they start: which images and pages, Paper or Ink, resolution, your handle and the credit, headings, each image's own choices, notes, and the file names. Before, changing the resolution while a ZIP was being made could mix Standard and Double images in it, and the handle or a heading could change partway through.
  - A redraw of the preview no longer turns the ZIP button back on while a ZIP is being made, so the same ZIP can't be started twice.
  - Share all: if something changes while the images are being made, they aren't offered for sharing; the button goes back to Share all… so they can be made again as things are now.
- **Choices hold for the visit when the browser won't save them.** When browser storage is full or blocked, choosing Double (or any other remembered choice) used to be silently ignored, so images stayed Standard. Now the choice is kept in memory and used for the rest of the visit; it just isn't remembered next time. Changing the credit or a book card's choices no longer puts an older resolution back.

## 1.15.0 — 2026-11-29

Standouts, the last of the planned optional images for My Month in Books. Your sheet and the `SETTINGS` block are unchanged, and saved choices carry over.

### Added
- **Standouts:** up to six books that stood apart this month, each with its cover, title, author, and the plain fact that sets it apart:
  - **My pick of the month,** if you choose one from the menu that appears under the list. It's kept for that month only.
  - **Longest read:** the most pages, among print and ebook books.
  - **Longest audiobook:** the longest Audio length, the book's own length, as pages are for print. When you heard it at another speed, your listening time is shown under it ("8 hours at 1.5×"); **Hide my listening speed** in the box under the list leaves that off. Pages and hours are never compared.
  - **Oldest book** and **newest book:** the earliest and latest publication years (newest only when the years differ).
  - **Furthest into a series:** the highest Series #, as "Book 7 of The Expanse" or "Vol. 12 of …" for manga and comics, only when it's book 3 or later.
  - Each needs at least two books with that information. Ratings aren't used (The shelf and Gut vs. rubric show those), and neither is how fast a book was read.
- **A book appears once.** If it also holds another spot, that's said under it ("Also my longest read: 612 pages") rather than another book taking the spot. When two books tie, the first read is shown and the other is named ("Tied with Paper Harbor"); when three or more tie, nothing stands out and the spot is left out.
- It needs at least two standouts; with only one, the box under the list suggests choosing a pick.
- Two standouts stack with large covers; three to six sit two across. The title, author, and fact sit centered beside each cover.

### Changed
- The box under the list for an image's own choices can now hold more than one image's choices at a time, and menus as well as checkboxes.

## 1.14.0 — 2026-11-29

My reading profile, another optional image for My Month in Books. Your sheet and the `SETTINGS` block are unchanged, and saved choices carry over.

### Added
- **My reading profile:** a closer look at the month's books, in up to three sections the month can support:
  - **How I read them** (print, ebook, audiobook), when there are at least two formats and My month in numbers isn't already charting them.
  - **When they were published,** by decade, newest first, when at least three books have a publication year across two or more decades.
  - **Originally written in,** when there are at least two original languages. Nothing is assumed for a book with none recorded.
  - Books with no publication year or original language are counted in a line on the image. A list too long for the room ends with the rest added together ("Earlier"), so the counts still cover every book. Every original language gets its own row: other lists are shortened first, and "Other languages" appears only when there's truly no room.
- **Author gender** and **books marked as by BIPOC authors** are offered in a box under the list while the profile is on, **off unless you switch them on**, and saved with the month's set choices. Author gender uses your own values, with every value on its own row, never added together into "Other." BIPOC authors is one line, "3 of 7 books marked as by BIPOC authors," because an unticked box isn't read as a no. Either one takes the place of one other section; the notes say which was left out.
- It needs at least five books and two sections to show; otherwise it says why.

## 1.13.1 — 2026-11-29

Grids of covers in My Year in Books and My Month in Books use the space the way the single month or year image does. Your sheet, saved choices, and the `SETTINGS` block are unchanged.

### Fixed
- **Covers as large as the space allows.** A grid of covers used to try each number of columns only at the widest a cover could be, and if that was too tall, moved to more, smaller columns. Now each number of columns gets the widest covers that fit across and down, so a 16-book month shows 6 columns of larger covers instead of 7 smaller ones.
- **Rows spread out to fill the image**, as on the single image, instead of sitting bunched together in the middle with empty bands above and below.
- **Titles under covers can run to three lines** before they're shortened, as on the single image.
- **The whole shelf shares its books out evenly** across images (no more than 60 each): 61 books are 31 and 30, not 60 and 1.

These apply to The shelf in My Month in Books and to the top reads, genre shelves, and the whole shelf in My Year in Books.

## 1.13.0 — 2026-11-29

Two more optional images for My Month in Books. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and My Year in Books looks the same as before.

### Added
- **Gut vs. rubric** for a month: the same image as in My Year in Books (average matrix scores, the highest matrix average, and the book whose rating is furthest from its matrix average), for the month's books. It needs at least three books that month with every matrix score.
- **Notes from my reading life:** a text image for a few words of your own about the month. Switch it on and a box appears under the list; the image joins the set once you write something.
  - It's set as large as fits (52 px down to 32), keeps your paragraph breaks, breaks a word too long for a line, and sits in the middle of the image when it's short. A long note continues onto more images, headed "…, continued," rather than being cut off. Up to 3,000 characters.
  - **Kept only while the page is open, for that month alone.** It isn't saved in your browser or your sheet, and it isn't carried into another month.
- Both start switched off, like Threads of the month.

### Changed
- **Gut vs. rubric** (year and month) now labels its featured book "Rated furthest above its matrix average" or "Rated furthest below its matrix average," so it's clear why that book is there.
- While you type a heading or a note, the download, copy, and share buttons wait until the image has been redrawn, so nothing out of date goes out.

## 1.12.0 — 2026-11-29

Threads of the month, the first optional image for My Month in Books. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and the usual two images are the same as before.

### Added
- **Threads of the month** in My Month in Books: up to eight tags that came up on at least two of the month's books, most first, in your own spelling, each with its count and a bar for the share of the month's books that have it. "Top 8 of 12" appears when there are more. It needs at least two such tags. Its notes say how many tags came up on one book only.
  - It's **optional and starts switched off**: tick it in the list to add it to the set. Images like it stay off until you choose them, including in sets you've already arranged.
- **Restore the usual images and order**, under the list of images in My Year in Books and My Month in Books, appears once you've changed which images are included or their order, and puts them back.

## 1.11.0 — 2026-11-29

Your own headings on set images, and filters named the way a person would say them. Your sheet and the `SETTINGS` block are unchanged, and saved choices carry over.

### Added
- **Heading on this image** in the My Year in Books and My Month in Books panel. Type a heading for the image being shown to use it instead of the usual one; leave the box blank, or click **Use "…"**, to go back. Headings are saved with the set's other choices: for each year, and once for every month.
  - A heading on an image that continues onto more images adds ", continued."
  - Renaming The shelf in My Month in Books moves the month to the line at the top, so the image still names it.
  - The year image (its heading is the year) and genre shelves (named in their own editor) have no box.

### Changed
- **"A month in numbers" is now "My month in numbers,"** in the first person like the other images.
- **Filters on images read like a phrase, not a column name:** "By women" instead of "author gender Female" ("By men," and otherwise in your sheet's own spelling and capitals: "By nonbinary authors," "By multiple authors," "By Two-Spirit authors"), and likewise "Originally in Japanese," "Published by Seven Seas," "Narrated by Steven Pacey," "By Ann Hale," "Roads series," "Told in first person," "On audio," "For adults," "Rated 4.5," and a tag in quotation marks. This applies to the line at the top of set images and the single image's stats line. The page's own filter bar is unchanged.
  - Filters that may name a person still show as "Selected books" unless you tick **Show "…" on the images**, which now shows the phrase the images will use, such as "Recommended by Josh."
  - "New-to-you authors" on images is now "By new-to-me authors," in the first person like the rest of the image.

## 1.10.0 — 2026-11-29

My Month in Books: a set of images for a month. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and the single month image is the same as before.

### Added
- **My Month in Books.** A month view's button is now **Create My Month in Books**, and it makes a set of images about the month, in the same sizes and looks as My Year in Books:
  - **The shelf:** every book finished that month, highest rated first, each with its rating and title, under the month's name, the number of books, and the average rating (noting how many were rated when some weren't). A big month continues onto further images rather than shrinking covers past recognizing.
  - **A month in numbers:** pages read, time listened, books by new-to-me authors, and books in translation (up to four; when fewer apply, such as in a month of only audiobooks, the average rating, pages per book, hours per audiobook, or median days per book fill out the four, in that order), a genre chart (or a format chart when there's only one genre), and up to three tags that came up on at least two books, shown as pills with their number of books. The sections are spaced to fill the image. It needs at least two of these; otherwise it's listed as unavailable, with the reason.
  - Every image has notes on what it counted, including that a book finished this month may have been started earlier.
  - Files are named `my-month-in-books-2026-11.zip` and `my-month-in-books-2026-11-01.png`, and so on.
  - Filters and **Include manga and comics** work as they do in My Year in Books.
- **One image** in the same dialog makes the single month image. The month's dialog opens as a set the first time, then the way you last left it.
- Choices of which images to include, and their order, are saved once for every month, separately from each year's.

### Changed
- **Time listened under an hour is shown in minutes** on My Year in Books and My Month in Books. Before, less than an hour of listening was left off the year image.

### Fixed
- The My Year in Books notes no longer say the page's filter isn't applied. It has been since 1.9.0; the notes now say only the filtered books are counted, once.
- **Show "…" on the image(s)** now says "image" or "images" to match the kind of image you're making.

## 1.9.0 — 2026-11-29

My Year in Books follows the page's filter and the manga and comics choice. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and without a filter every image is the same as before.

### Changed
- **My Year in Books covers the books the page is showing.** With a filter on, every image in the set (its counts, charts, top reads, shelves, and the whole shelf) is about the filtered books. Before, the set always covered the whole year, whatever the filter.
  - The line at the top of each image names the filter, such as "MY 2026 IN BOOKS · GENRE FANTASY," so the set never passes for the whole year. A long one is set smaller, then shortened, to fit.
  - A filter that may name a person (Recommended by, How I found it, Source) shows as "Selected books," and the status says why, unless you tick **Show "…" on the images**, as with the single image.
  - The "What it's based on" notes for the year image say the set is filtered.
- **Include manga and comics** now appears for My Year in Books too, when some of the books are. Untick it to leave them out of every image in the set; the status says how many are left out. It's ticked again the next time you open the dialog, as before.
- In the share dialog, the manga and comics and filter-name checkboxes now sit above the single image's options, since they apply to both kinds of image.

## 1.8.0 — 2026-11-29

Progress on a book card for a book you're reading. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and no card changes unless you type a number.

### Added
- **Progress (this card only)** in the image card dialog, for books you're reading or have paused. Type a whole number from 0 to 100 and the card shows "42% through" over a thin bar: beside the cover, under the details, in Standard and on the first Long-form card, and centered under the details in Cover feature.
  - It starts empty on every card, which leaves progress off, and isn't saved.
  - Anything other than a whole number from 0 to 100 isn't drawn, and the box says so.
  - Shelfprint never works it out for you from dates, pages, or listening time, and 100% doesn't change the book's status or its top line.

## 1.7.1 — 2026-11-29

### Fixed
- **The earlier book's cover gets the same help as this book's.** If its host won't let it into the image, or only another cover could be used, the card now says so in a notice of its own and offers **Choose image from device** and, with the Share-image fallback off, **Try cover through proxy**, for the earlier book only and for this card only. Before, the card quietly showed a title card for it, and the proxy was only offered for this book's cover. The card can still be saved either way.

## 1.7.0 — 2026-11-28

An earlier book in the series, beside this one on a book card. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and no card changes unless you choose a book.

### Added
- **Earlier book in the series** in the image card dialog, for a book whose Series appears on finished books by the same author elsewhere in your log, from any year. Choose one, and a Cover feature card shows its cover, smaller, to the left of this book's, with its place in the series and "Previously read" beneath it ("#2 · Previously read," or "Vol. 2" for manga and comics; just "Previously read" when it has no Series #) and an arrow between. **Show its rating** adds the rating you gave it, when there is one; it starts off.
  - **Which books:** finished books with the same Series and author, as written in your sheet (capitals, accents, and extra spaces don't matter), other than this book. A volume you've read more than once is listed once. DNF books and books still being read aren't offered.
  - **In what order:** when this book has a Series number, books numbered lower come first, nearest first, and the nearest is marked "(the one before)"; books without a number follow, and higher numbers aren't offered. Without a Series number on this book, nothing is marked "the one before": the page never guesses a reading order from titles or dates.
  - It's shown in Cover feature only; in Standard and Long-form the choice is greyed out and says so. Nothing is shown until you choose a book, and the choice isn't saved.
  - Both covers come from the same places as any other image, with the same settings and fallbacks. With two covers on the card, **Use an image from this device for this book's cover or the earlier book's cover** says which one you're replacing; either image is for that card only.

### Changed
- **A card that can't be saved now shows what's wrong and how to fix it.**
  - The preview outlines what's missing where it would go: "Your text doesn't fit here (40 words)," or "Not enough room for the cover." The outline only ever appears on a card that can't be saved, so it never reaches a saved image.
  - A box above the Download button says what's wrong in a sentence and offers up to three one-click changes, such as **Switch to Standard**, **Switch to Long-form**, **Don't show the earlier book**, **Use a Small top line**, **Leave the tags off**, **Use Story 9:16**, or **Leave the text off**. Each change is tried first and offered only if, on its own, it makes the card fit. Choosing one sets the same control you could set yourself, so it's as easy to undo. When your words are part of the problem, **Or edit the text for this card** opens the editor. When no single change works, the box says what to try.
- **Present as** is hidden when Text to share is None, since there are no words to present.

## 1.6.0 — 2026-11-28

A headline style for a book card's top line. Your sheet and the `SETTINGS` block are unchanged, and cards for finished books start out as they did.

### Added
- **Top line style: Small or Headline**, in the image card dialog, for every book and every layout. **Small** is the line in small capitals, as before. **Headline** sets it large, in the serif, with its date in smaller type beneath instead of joined to it ("Just started" over "November 24"). A long headline stays on one line if it can at a slightly smaller size, and otherwise takes two.
  - In **Cover feature** the headline is centered over the cover.
  - In **Standard** and on the first **Long-form** card, a headline gives the cover a little more room beside the title and details (about a third of the width), and sets your words, with their label, below a thin rule.
  - Square gets a smaller headline and cover, and Story keeps its safe areas.
- Cards for **books you're still reading start with Headline**; cards for **finished books start with Small**. Each choice is remembered in this browser separately, so changing one doesn't change the other.

### Changed
- **Tags fit in Cover feature**, centered above the footer. Before, the Tags option was greyed out there. If you had Tags ticked, a Cover feature card now shows them and its cover is a little smaller; untick Tags to leave them off. Matrix scores still don't fit in Cover feature.

### Fixed
- When words didn't fit on one card and didn't fit on 10 Long-form cards either, the card switched to Long-form anyway and showed an empty preview. It now stays in its layout and says the text doesn't fit on one card or on 10 Long-form cards.

## 1.5.0 — 2026-11-28

Book cards for sharing a book you're reading. Your sheet, saved choices, and the `SETTINGS` block are unchanged, and cards for finished books look as they did.

### Added
- **Top line choices for a book in progress.** Besides the line from Status, a card can say **Just started** (with the day you started), **My next read**, **Reading update**, **Picking this back up**, or, for a book in a series, **Continuing the series**. An audiobook gets **My next listen** and **Listening update**. Nothing is chosen for you: the card starts with the line from Status every time. "My next read" and "Picking this back up" leave the start date off, since it would contradict them. A line you type still replaces any of these, and clearing it brings the choice back. The choice isn't saved and starts over on the next card.
- **Show the date**, for a book in progress with a start date or a dated DNF, turns the date off and keeps the status.
- **Label above the text**, for a book in progress whose card has words: **Why I'm reading it**, **What I'm hoping for**, **Reading project**, **First impressions**, **Read with me**, or your own. It's drawn in small capitals just above your words, in every layout, and isn't saved.
- **New Include options:** **Series** ("Cat Saga · #2", or "Vol. 3" for manga and comics), **Narrator**, **Publication year**, and **Original language** (offered only when it differs from the language you read it in). Each is offered only when the sheet has it, and all start off.

### Changed
- **When I read it** is now **Reading status and date**, and is offered for every book in progress and every DNF, dated or not. An undated DNF's top line is "DNF."
- For a book in progress, **rating and matrix scores start off** on every card, and turning them on there isn't remembered. Finished books keep your usual choice.
- Words on a card for a book in progress no longer get "My review" as a top line.
- **While you type** in the card dialog (or your handle in the share dialog), Download, Copy, and Share are greyed out until the image catches up, so they never save an image from before your last keystroke.

## 1.4.0 — 2026-11-28

Book cards for books you haven't finished. Your sheet, saved choices, and the `SETTINGS` block are unchanged.

### Added
- **A top line for books in progress.** A book card's top line used to come only from the month you finished, so a book you're reading had none. It now comes from Status: **Currently reading**, **Currently listening** (when Format is an audiobook), or **Temporarily set aside** (Paused), followed by the day you started when the sheet has a Start date, such as "Currently reading · Started November 24." The year is added when it isn't this year. It shows in every layout, Cover feature included, and **When I read it** under Include turns it off, as before.
- **Top line (this card only)** in the image card dialog. Type a line, such as "Halfway through," to replace the top line on that card, in any layout. It isn't saved and isn't carried to the next card. The automatic line shows in the box as a hint.

### Changed
- A DNF book's top line now reads **DNF · September 2026** instead of "I set this aside in September 2026."
- A top line too long for the card at its usual size is set slightly smaller instead of running past the margin.

## 1.3.0 — 2026-11-28

Sharper images. Your saved choices and the `SETTINGS` block are unchanged, and images at the Standard resolution are the same size as before.

### Added
- **Resolution: Standard or Double**, in the share image dialog (the month image, the year's one image, and My Year in Books) and in the image card dialog. Double draws the same image at twice the size, 2160 px wide instead of 1080, so covers and text stay sharp when zoomed in or printed. Instagram shrinks images back to 1080 px wide, so Double matters most elsewhere. Standard is the default; the choice is remembered in this browser and shared by every kind of image, like the "Shelfprint" credit.

### Changed
- **Bigger covers in images.** When making an image, Shelfprint first asks for a larger copy of a cover whose link names a size: Google Books (which sends a thumbnail about 128 px wide unless asked for more, including every cover found by Google Books lookup), Amazon and Goodreads (a size code such as `._SY75_` in the file name), Open Library's small and medium sizes, and WordPress sites, where many publishers keep their covers (a smaller copy is named for its size, such as `-300x450`). If the larger copy can't be had, the link is used as it was. The same goes for covers fetched through the share-image fallback, and for a book card's one-time fetch through images.weserv.nl. The page itself loads covers as before.
- **Smoother shrinking of large covers.** Covers drawn into images are now shrunk with the browser's highest-quality smoothing, so lettering on a big cover no longer comes out jagged.

## 1.2.1 — 2026-11-14

A fix to the spreadsheet template. The page is unchanged, and so are your saved choices and the `SETTINGS` block.

### Fixed
- **Deleting a row no longer breaks the Checks tab.** In earlier copies of the template, deleting a row from the Reading Log (the example row, say) made every Reading Log check read "Check failed" and put errors in the Series tab's Read this year column. Deleting a row from the TBR did the same to the TBR checks, and could make the Series tab's Next access show another book's entry. The helper formulas now look up each row by its position, so you can delete rows, or clear them, as you like. No columns changed.
- The README said "Check failed" usually meant the hidden `_ChecksData` tab had been edited, and its fix didn't work for a deleted row. It now gives the likelier cause and steps that repair an existing sheet.

If you copied the template before this version and have never deleted a row, nothing is wrong with your sheet. To make it safe to delete rows, follow the repair steps under "A Checks count says 'Check failed'" in the README's Troubleshooting.

## 1.2.0 — 2026-11-11

Manga and comics in the images. They still count in every total, rating, and cover gallery. If your log has none, or doesn't use the Form column, nothing changes for you.

### Added
- **Include manga and comics** in the share image dialog, when some of the books in the month (or the year's one image) are manga or comics. It's named for what's there, such as "Include 2 manga," and starts ticked. Untick it to leave them off that image: the stats line and other counts on the image then cover only the books shown, and the dialog says how many were left off. Your page and your sheet don't change.
- **Form values in genre shelves.** In My Year in Books, a shelf can now include Form values, such as Manga, alongside Genre and Sub-genre values. They're offered when the year has manga or comics, in a group of their own headed Form. Shelves you've already made work as before.
- **Art by** on book cards for manga and comics, under the author, from the Illustrator / artist column. It's left off when the artist is the author, however the names are written ("Sato, Ren" and "Ren Sato" match). It's one of the Include choices, on to start with and remembered like the others.

## 1.1.0 — 2026-11-11

Manga and comics get more attention on the page. If your log has none, or doesn't use the Form column, nothing changes for you.

### Added
- **A tile for manga and comics** in a month's or year's headline numbers, with a count for each form. It appears only when the books in view include some, and is named for what you read: "manga," "graphic memoirs," or "manga and comics" for a mix. When every book in a month is the same one form, the books finished tile says so ("all manga") in place of a second tile.
- **Pages read** and **days per book** keep their totals for all books, and their notes now add the figure for manga and comics.
- **Form and Audience charts.** The page now charts both columns when your books have more than one value in them. Click a bar to filter. Until now these two columns were read but not shown.
- A book's details show its **Form** and **Audience**. Click either to filter.
- **Webtoon** and **Manhua** are in the template's Form list. If you copied the template earlier, you can add them on your Lists tab.
- `tests/`: checks for people changing the page's code.

### Changed
- A series of manga or comics is counted in volumes ("vols. 1–5") in the year's Series list.
- The Series list joins numbers with a dash only when they follow one another. A series where you read books 1, 3, and 5 now reads "books 1, 3, 5" where it used to read "books 1–5."

## 1.0.1 — 2026-11-11

Nothing changes in how the page looks or works. Your sheet, your saved choices, and the `SETTINGS` block are untouched.

### Changed
- **The page's code is reorganized to be easier to read and change.** It's laid out one statement per line, opens with a contents list, and gives its parts descriptive names. The three kinds of image (the month or year image, My Year in Books, and book cards) now share one set of code for sizes, type, covers, and saving, copying, and sharing, so a fix to one reaches all three.
- Code that no longer did anything was removed.

## 1.0.0 — 2026-11-06

Shelfprint's first stable version. From here, your sheet's columns, what's saved in your browser, and the `SETTINGS` block stay stable through every 1.x version. See [Versions and what stays stable](README.md#versions-and-what-stays-stable).

### Changed
- The welcome screen and README lead with **Track once. Share anywhere.**
- The welcome screen links to the guide, the Excel and LibreOffice templates, and the source code on GitHub. The footer's link is now **Guide and source**, and a copy of the page opened from your own computer links to Shelfprint's repository too.
- The welcome screen, footer, and README say your file stays in your browser, replacing "never uploaded" and "isn't uploaded to Shelfprint." Optional connections are still listed with exactly what they send.
- The README's Quick start uses the Shelfprint website and Google Sheets, with Excel, LibreOffice, a downloaded copy of the page, and publishing your sheet as alternatives.
- The README explains how saved choices are matched to books, and that Safari may clear saved data after seven days without a visit.

## 0.5.1 — 2026-11-06

### Changed
- **Long-form divides text more evenly.** Each way of dividing the text is measured as the cards will be drawn, counting the cover and book details on the first card and the credit, matrix scores, and tags on the last, and the most even set is used. A nearly empty continuation card is avoided.
- **Clause breaks.** If breaking between sentences would leave one card with much less of your text than another, a break can fall inside a sentence, after a semicolon, colon, or dash. A sentence too long for one card also breaks at a clause before it breaks between words.
- The type stays the largest size that needs no more cards. It's made smaller only to keep a sentence from breaking between words, never just to even out the cards.

### Fixed
- A sentence could break between words at a larger type size when a smaller size with the same number of cards kept it whole.
- At the square size with matrix scores and tags, a Long-form set could collapse into one card that ran past its edges and couldn't be saved.

## 0.5.0 — 2026-11-06

### Added
- **Long-form**, a third layout for image cards: a long review becomes a numbered set of up to 10 cards. The first card shows the book; later cards repeat the title with "Continued" and are numbered "2 / 3." Your complete text is kept.
- Breaks fall between sentences, at the end of a paragraph where they can, and the cards are filled about equally. A passage too long for one card continues onto the next, and the card says so.
- The type is the largest size from 36 to 46 px that needs no more cards than 36 px would. Every card in a set uses the same size.
- Matrix scores, tags, and a quotation's credit close the set on the last card. Mixed italics carry across cards.
- When the text doesn't fit a Standard card, the card switches to Long-form and says why, unless you chose a layout yourself.
- Preview every card in the set, download them all as a ZIP or one at a time, copy one card, or share the whole set. Files are named so they sort in order: `book-card-title-01-of-03.png`.

## 0.4.1 — 2026-11-06

### Added
- The month image and My Year in Books carry the same small "Shelfprint" credit as book cards, with the same **Shelfprint name in small type** toggle. It's one choice for all images: turning it off in one place turns it off everywhere.
- When a cover in the month image or My Year in Books is a different image than the one you chose (because your chosen cover's host won't let it into an image), the status line says how many.

## 0.4.0 — 2026-11-06

### Added
- **Create image card**, in each book's details: an image about one book to share wherever you like, in post, square, or story size, on Paper or Ink.
- Two layouts: **Standard** (cover, title, and your words) and **Cover feature** (a large cover, for cards with no writing). Cards with words start as Standard; you can switch.
- **Text to share** can be **As written**, **Edit for card** (shorten, tighten, or rewrite it for that card, at any length, or paste in a passage to quote), or **None**. Your sheet isn't changed, and **Revert to Tracker text** puts its text back. Books with no Freeform thoughts can still have text: choose **Write for card**. Text that's only on the card comes with a reminder and a **Copy text** button for pasting it into your sheet. A line or two shows in large type. Text is never cut off to fit: if it doesn't fit at a readable size, the card says so and can't be saved until something changes.
- **Present as Review, Quotation, or Mixed**, starting from your quotation marks and changeable either way. Quotations get a large quotation mark, a **Quotation author**, and a **Source work**, which start as the book's author and title and can be changed, for example to quote another reviewer.
- Choose what to include: rating, sub-genres and genre (sub-genres by default when a book has them), when you read it, the new-author note, reread, matrix scores, format and length, and tags. Matrix scores and tags are for the Standard layout and are greyed out in Cover feature.
- Source, How I found it, and Recommended by are left off every card until you turn them on, one card at a time, and are never remembered.
- An optional name or handle, and the word "Shelfprint" in small type, which you can turn off.
- If a cover can't be copied into the image, use an image from your device, or fetch that one cover through images.weserv.nl, for that card only. If the card could only use a different cover than the one you chose, such as the one in your sheet's Found cover column, it says so instead of swapping quietly.
- Covers are shown whole, never cropped, whatever their shape.
- Nothing on a card is cut off: titles print whole, long words and text without spaces wrap, quotation credits wrap, and tags wrap onto up to three rows. If something still doesn't fit, the card names it and can't be saved until something changes. As a last check, any text that would run past the card's edges or into the footer also keeps the card from being saved.

## 0.3.0 — 2026-11-06

### Added
- **Arrow keys between books.** With a book's details open, Left and Right open the previous or next book in the list you opened it from, in that list's order (its rank numbers, where it shows them). At the first or last book, nothing happens.
- In the year's month-by-month strips, Left and Right stay within the month, and Up and Down open the first book of the month above or below.
- In the table, the arrow keys move through the rows in their current sort order.
- Closing the book returns you to the last book you moved to.

## 0.2.0 — 2026-11-06

### Added
- **Find a book in [year]**, near the top of the year view. Type part of a title or author to see matching books from that year, with a small cover, the author, and the month read, then open one to see its details. Capital letters and accents don't matter. Finding a book doesn't filter the page or change any numbers. Use the arrow keys and Enter to choose a result, and Escape to close the list.

### Changed
- The page footer and the README now say your reading data "isn't uploaded to Shelfprint," rather than that it never leaves your browser. Cover lookup, when you turn it on, does send titles to Open Library, so the new wording is the accurate one.

## 0.1.1 — 2026-11-06

### Fixed
- Book details no longer show "Translator: from English" for a book with no translator. A Translator row appears only when a translator is named.
- Without a named translator, book details show **Original language** when Language read says the book was read in another language, and **Original title** on its own.

### Added
- **Show all of [year]** in a month's filter bar opens the year view and keeps the filter.

### Changed
- Share images leave out the value of a Recommended by, How I found it, or Source filter, because it may name a person. A checkbox in the share dialog puts it back for that image.

## 0.1.0 — 2026-11-03

The first versioned release: the Shelfprint page and the Shelfprint Tracker templates as first published.
