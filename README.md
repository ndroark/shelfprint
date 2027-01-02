# Shelfprint

**Track once. Share anywhere.** · [shelfprint.org](https://shelfprint.org)

Keep your reading in your own spreadsheet. Explore it with charts and cover galleries. Then turn it into images to share with the friends and communities you already have: a card for one book, a monthly wrap-up, or your year in books. No account required, and no Shelfprint server: your file stays in your browser.

[![Watch the 1½-minute Shelfprint introduction on YouTube](docs/shelfprint-intro-thumbnail.jpg)](https://www.youtube.com/watch?v=Nkw-VlY7GYw)

*[Watch the introduction on YouTube](https://www.youtube.com/watch?v=Nkw-VlY7GYw) (1:34).*

I spent a year closely cataloging my reading in a spreadsheet, adding new fields and finding new questions I wanted the data to answer. Eventually, the visualizations I wanted exceeded what I could comfortably build in Excel, so I began experimenting with HTML.

I wanted to keep the spreadsheet experience for entering and managing books, without depending on an external reading platform. I also wanted to share my reading with friends and communities, including people who don't use reading apps themselves. Shelfprint grew out of those experiments.

Two pieces work together to make your own shelfprint:

- **Shelfprint Tracker**, a spreadsheet template for Google Sheets, Excel, or LibreOffice Calc, where you log your books.
- **The Shelfprint page**, a single web page that reads an export of that spreadsheet and turns it into monthly wrap-ups, a full-year dashboard, image cards for single books, share images, and **My Year in Books** and **My Month in Books**, sets of images about a year or a month that you can download, copy, save, and post.

Plenty of sites will make a year-end recap from your reading. They decide what goes in it, using rules you can't see, from data they keep. Shelfprint works the other way around. Your log stays in your own spreadsheet. The page reads it in your browser and keeps it there. Every image in My Year in Books comes with a note on precisely what it counted and how, and you choose which images to include, which books to feature, and what order they go in.

No server, and no Goodreads, Kindle, or Amazon. Use whichever spreadsheet program you like.

**Make something of your reading.**

---

## Contents

- [Quick start](#quick-start)
- [What's included](#whats-included)
- [The spreadsheet](#the-spreadsheet)
  - [The minimum you need](#the-minimum-you-need)
  - [How books are placed in a year and a month](#how-books-are-placed-in-a-year-and-a-month)
  - [Tabs](#tabs)
  - [Reading Log columns](#reading-log-columns)
  - [The rating matrix](#the-rating-matrix)
  - [The Checks tab](#the-checks-tab)
  - [Capacity](#capacity)
  - [Using Excel instead of Google Sheets](#using-excel-instead-of-google-sheets)
  - [Using LibreOffice Calc](#using-libreoffice-calc)
- [The page](#the-page)
  - [Loading your log](#loading-your-log)
  - [Year and month views](#year-and-month-views)
  - [Manga and comics](#manga-and-comics)
  - ["Check your sheet"](#check-your-sheet)
  - [Covers](#covers)
  - [Share images](#share-images)
  - [Image cards for one book](#image-cards-for-one-book)
- [My Year in Books](#my-year-in-books)
- [My Month in Books](#my-month-in-books)
- [Privacy and outside connections](#privacy-and-outside-connections)
- [What's saved in your browser](#whats-saved-in-your-browser)
- [Hosting your own copy](#hosting-your-own-copy)
- [Versions and what stays stable](#versions-and-what-stays-stable)
- [Troubleshooting](#troubleshooting)
- [Known limits](#known-limits)
- [License](#license)
- [Credits](#credits)

---

## Quick start

1. **Make a copy of the template.** Open the [Shelfprint Tracker template](https://docs.google.com/spreadsheets/d/1dd7IoW6CZ1FUxA6jXaDFAfBWa-cRUX_9D34pGI1SGjk/copy) in Google Sheets and choose **Make a copy**. It goes into your own Google Drive.
2. **Log your books** on the **Reading Log** tab. Only **Title** and **End date** are required. No End date? Use **Month read** plus **Year read**. Row 3 is an example; type over it or clear it.
3. **Download the Reading Log as a CSV file.** Open the Reading Log tab, then **File → Download → Comma-separated values (.csv)**.
4. **Open the Shelfprint page** at **[shelfprint.org/app](https://shelfprint.org/app)**, and drop the CSV onto it or click **Choose a file…**.
5. **Bookmark the page.** It keeps your log in this browser, so your books are there the next time you open it. To update, download a fresh CSV and use **Load new export…** at the top of the page.

Just want to see what it does? On the first screen, click **try it with sample books**. The samples are public-domain classics with an invented reader's ratings and notes. Nothing is saved.

**Other ways to use Shelfprint:**

- **Skip the download each time.** Publish the Reading Log tab as a CSV link, and the page loads your latest data whenever it opens. Anyone with that link can read the whole tab, including columns such as Recommended by. See [Loading your log](#loading-your-log).
- **Excel or LibreOffice Calc** instead of Google Sheets: download `Shelfprint_Tracker.xlsx` or `Shelfprint_Tracker.ods` from this repository. See [Using Excel instead of Google Sheets](#using-excel-instead-of-google-sheets) and [Using LibreOffice Calc](#using-libreoffice-calc).
- **Open the page from your own computer.** Download `shelfprint.html` and open it in your browser. It works the same way, though **Copy image** and phone sharing work best from the website.
- **Host your own copy**, with your own starting settings. See [Hosting your own copy](#hosting-your-own-copy).

---

## What's included

| File | What it is |
|---|---|
| `shelfprint.html` | The whole Shelfprint page in one file: no install, no build step. Open it locally, or host it anywhere that serves static files. |
| `Shelfprint_Tracker.xlsx` | The Shelfprint Tracker template for Excel (Microsoft 365 or Excel 2019 and later). |
| `Shelfprint_Tracker.ods` | The OpenDocument version of the tracker for LibreOffice Calc. Major spreadsheet functions and CSV import into Shelfprint have been tested. |
| [Google Sheets template](https://docs.google.com/spreadsheets/d/1dd7IoW6CZ1FUxA6jXaDFAfBWa-cRUX_9D34pGI1SGjk/copy) | The same template for Google Sheets. The link makes a copy in your own Google Drive. |
| `index.html` | The front page at [shelfprint.org](https://shelfprint.org): what Shelfprint is, with links to the page and the templates. |
| `app/index.html` | Sends visitors from [shelfprint.org/app](https://shelfprint.org/app) to `shelfprint.html`. |
| `site/` | Images and the typeface file for the front page. |
| `guide/index.html` | This guide as a web page, at [shelfprint.org/guide](https://shelfprint.org/guide/). It's built from this file by `tests/guide.js`; don't edit it by hand. |
| `sitemap.xml`, `robots.txt` | Tell search engines which pages shelfprint.org has. |
| `CNAME` | Tells GitHub Pages that this copy is served at shelfprint.org. |
| `README.md` | This file. |
| `CHANGELOG.md` | What changed in each version. |
| `LICENSE` | The MIT License. |
| `tests/` | Checks for people changing the page's code. Not needed to use Shelfprint. See [tests/README.md](tests/README.md). |

---

## The spreadsheet

### The minimum you need

Every finished or DNF book needs a **Title** and one of these:

- an **End date**, or
- a **Month read** plus a four-digit **Year read**.

That's all. Every other column is optional. Leave a column blank, and the page skips the sections that need it. A reader who tracks only titles and dates still gets a complete, shorter wrap-up. Tracking more (ratings, formats, genres, and tags) adds more charts and images.

### How books are placed in a year and a month

The spreadsheet and the page use the same rules, so the counts in your sheet and on the page agree.

**Year**, for books marked Finished or DNF:

1. The year of the **End date**.
   - One exception: if **Month read** is December and the End date is in early January, the book stays in December's year. A book you finished just after New Year can still count toward the year you mostly read it in.
2. Otherwise, **Year read**, if it's a whole four-digit year.
3. Otherwise, the book has **no year**. It isn't counted in any year, and both the Checks tab and the page tell you about it. Neither ever guesses a year.

**Month:** **Month read** when it's filled in (the month's name, or its number from 1 to 12), otherwise the month of the End date. A Month read one month before the End date is treated as normal (a book that straddles two months). Larger differences are flagged as advisories, and Month read still wins.

**Reading** and **Paused** books don't belong to a finishing year. The page shows them under **Currently reading**, which covers all years.

If both an End date and a Year read are present and they disagree, the End date wins, and the disagreement is flagged.

### Tabs

| Tab | What it's for |
|---|---|
| **Reading Log** | One row per book you read, are reading, or set aside. The page reads this tab. |
| **TBR** | Books you want to read: where you heard about them, library holds, and wait times. The strip at the top counts holds and how long the oldest book has waited. When you start a book, tick **Started?** and keep the row. The Reading Log looks up where you heard about it, if you have entered that data. |
| **Series** | One row per series. Read this year, Last read #, Next up #, Left to read, and Next access fill themselves in from the Reading Log and TBR. |
| **Fields** | A guide to every column: what to enter, an example, and what it's used for in Shelfprint. |
| **Lists** | The choices behind every dropdown (genres, formats, statuses, sources, and so on). Add your own at the bottom of any list. |
| **Settings** | **Reading year**, which only sets the year counted in the Series tab's *Read this year* column. It doesn't decide which year a book belongs to. |
| **Checks** | Data checks that update as you type. See [The Checks tab](#the-checks-tab). |
| **Found covers** | Optional. Covers the page looked up, pasted back into your sheet so they stay with your data. See [Covers](#covers). |
| `_ChecksData` (hidden) | Helper calculations for the Checks, Series, and Reading Log tabs. Don't edit or delete it. |

Gray (calculated) columns fill themselves in. Don't type in them.

To remove a book from the Reading Log or TBR, clear its row or delete the row. Either is fine.

### Reading Log columns

The **Fields** tab describes every column in detail. In order:

| Group | Columns |
|---|---|
| **Core data** | Title, Author, Status |
| **When you read it** | Start date, End date, Month read, Year read |
| **About the book** | New-to-me author?, Genre, Sub-genre(s) |
| **Rating matrix** | Character pressure, Style & Voice, Conceptual Charge, Structure & Form, Affective Afterlife, Matrix Average *(calculated)* |
| **Simple rating** | Rating |
| **Additional data** | Series, Series #, Publication year, Audience, Form, Format, Page count, Word count, Audio length, Listening speed |
| **Reading data** | Days to read, Percent at DNF?, Reread?, Source, How I found it, Recommended by, Publisher, Imprint, Original title, Original language, Language read, Author gender, Bipoc author?, Tags, Narrative perspective, Freeform thoughts, Translator, Narrator, Illustrator / artist |
| **Identifiers** | ISBN, Cover URL, Found cover *(calculated)*, Record ID |

A few columns worth knowing about:

- **Author:** "Last, First" or "First Last" both work. Separate co-authors with a semicolon.
- **Status:** Finished, Reading, DNF, or Paused. A few plain wordings that mean the same also work, such as Read, Currently reading, Did not finish, and On hold. The page reports any other status and doesn't count that book.
- **Dates:** 2026-03-05 is best, because it can't be misread. Dates like 05/03/2026 work too: the page reads them as month/day or day/month by looking for dates in your sheet that can be read only one way, such as 13/03/2026, and **Check your sheet** says when it couldn't tell. A date that doesn't exist, such as 2026-02-30, is reported and treated as blank. A month in words works as well (5 March 2026, or Mar 5, 2026). An End date of just a year and month (2026-03, or March 2026) counts in that month. Anything looser, such as "Spring 2026," is reported, not guessed.
- **Rating and matrix scores:** any number from 0.5 to 5, in whatever steps you like (3.75 is fine). Anything outside that is left out, and the page reports it. A decimal comma (4,5) works too, and so do 4½, 4/5, and ★★★★½.
- **Publication year:** the year the book was first published. Write a year before 1 as a negative number, such as -700. "700 BCE" works too.
- **Audio length:** hours:minutes, such as `10:30`. The page also reads 10h 30m and 45 min. **Listening speed:** a decimal such as `1.5`; blank means 1×. The page reports both total audio length and actual listening time.
- **Form:** how the book is told: Prose, Verse, Short stories, Graphic novel, Manga, Manhwa, Manhua, Webtoon, or Comics. Add your own on the Lists tab. See [Manga and comics](#manga-and-comics) for what the page does with it. **Audience:** who the book was published for, such as Adult, Young adult, Shonen, or Josei.
- **Tags and Sub-genre(s):** comma-separated, all in one cell. Reuse the same wording each time ("Grief", not "Grieving") so they count together. The Checks tab catches tags that differ only by capital letters or a final s.
- **How I found it / Recommended by:** fill themselves in from the TBR tab when the title matches there. Type over them for books that weren't on your TBR.
- **Cover URL:** a link to a cover image you chose. It always wins over looked-up covers.
- **Blanks:** leave a cell empty when there's nothing to record. For numbers and dates, "n/a" and a dash count as empty too. The page reports a number it can't read, such as a Page count of "300-350," and treats it as blank.
- **Record ID:** optional. A code for the row that never changes, such as `2026-001`. Use it when you log two editions of the same title, or a reread, and want each row to keep its own cover. Don't reuse an ID.

The page finds columns **by their header names**, not their positions. You can reorder columns, and other spreadsheets work too, as long as the headers match. A few alternative headers are also recognized, such as "Date finished" for End date or "Pages" for Page count.

### The rating matrix

The five matrix categories are a suggestion. You can rename them, and you can add or remove categories, as long as all the score columns sit **directly to the left of Matrix Average**:

- The page uses up to eight matrix columns and shows whatever names you give them.
- **Matrix Average** is calculated only when every score in the row is filled in. One blank score means no average, never a misleading partial one.
- Scores outside 0.5–5 are left out, and the page reports them.

### The Checks tab

The Checks tab lists problems the page would trip over, with a count, a severity, the rows involved, and how to fix each one.

- **Errors** stop a book from appearing correctly in Shelfprint:
  - books that can't be placed in a month
  - a Month read with no year
  - an End date and Year read that disagree
  - a Status not on the list
  - Record IDs used more than once
- **Advisories** are worth a look but won't break anything:
  - a Month read that doesn't match the End date
  - finished books missing a rating
  - a partly filled matrix
  - titles logged twice without Reread? ticked
  - repeated titles without Record IDs
  - series names missing from the Series tab
  - titles that look like a volume (Vol. 2, Book 3, #4) with no Series
  - tag and author spelling variants
  - TBR books not ticked Started?
  - values that aren't on their dropdown lists

A count of **0** means the check passed. **Check failed** means a helper formula broke, and the check never shows a reassuring 0 when it couldn't run. In a copy of the template from before version 1.2.1, deleting a row from the Reading Log or TBR does this. Otherwise, the hidden `_ChecksData` tab was probably edited. See [Troubleshooting](#troubleshooting) for the fix.

### Capacity

The Reading Log supports rows **3 to 1000**, which is about 998 books. The TBR supports rows 4 to 1001. Dropdowns, validation, and every check cover those full ranges.

You can keep several years in one sheet. At 100–150 books a year, that's six years or more. Each book's year comes from its own dates, so years never mix. In testing, a sheet with all 998 rows filled recalculated in well under a second after a normal edit. Rows beyond 1000 get no dropdowns or checks.

### Using Excel instead of Google Sheets

The Excel template has the same tabs, formulas, dropdowns, and checks as the Google Sheets version.

- **Requires Microsoft 365 or Excel 2019 or later.** The checks use TEXTJOIN, MAXIFS, and MINIFS, which older versions show as `#NAME?`.
- **To export:** select the **Reading Log** tab, then **File → Save a Copy** (or **Save As**) **→ CSV UTF-8 (Comma delimited)**. (Plain **CSV** can lose accents. The page reads it the way Windows usually writes it, and **Check your sheet** says so.) Excel saves only the active tab, so make sure Reading Log is the one selected.
- Where Excel uses a comma as the decimal mark, as in much of Europe, it saves this file with semicolons between fields and decimal commas in numbers. The page reads it either way.
- LibreOffice Calc also opens the template and calculates it correctly.

### Using LibreOffice Calc

The repository also includes `Shelfprint_Tracker.ods`, an OpenDocument Spreadsheet version of the tracker for LibreOffice Calc. It does not require Excel or a Google account.

The major spreadsheet functions have been checked in LibreOffice Calc, and a CSV exported from the tracker has been successfully imported into the Shelfprint page. This was a practical compatibility check, not an exhaustive test of every formula, validation rule, or edge case.

**To export:** select the **Reading Log** tab, choose **File → Save As**, select **Text CSV (.csv)** as the file type, and confirm that you're exporting only the current sheet. Keep UTF-8 and comma-separated fields when prompted. Load the resulting CSV into `shelfprint.html`.

---

## The page

### Loading your log

Drop a CSV onto the page, or click **Choose a file…**. The file is read in your browser and kept in that browser, so the page shows the same data next time you open it. To update, export again, and use **Load new export…** at the top of the page. This is the default, and the most private way: your log goes only where you put it. If a file can't be read, the log you had open stays, and the page says what went wrong. If a log is too big for your browser to save (most allow about 5 MB for each site), or saving is blocked, the page still shows it until you close it, and says so.

**Optional: load straight from a published sheet.** In Google Sheets you can publish the Reading Log tab as a CSV (**File → Share → Publish to web**, then choose the Reading Log tab and CSV) and paste that link into the page's **Settings**. The page then loads your latest data each time it opens. Publishing makes the whole tab readable by anyone with the link, including personal columns such as Source, How I found it, and Recommended by, so share the link with care. If the link can't be reached, or answers with something that isn't a reading log, the page shows the copy saved in your browser with a **Not up to date** notice, rather than presenting old data as current.

### Year and month views

The bar at the top switches between the year and each month, with the number of books finished in each. Month pages also have links back to the year and to the months on either side.

- **Year view:** headline numbers (books, hours of audio, pages, average rating, new-to-you authors, busiest month, and pace), then:
  - books finished each month
  - your top-rated books
  - genre, format, and rating breakdowns
  - form and audience breakdowns, when your books have more than one of either
  - who you read
  - series progress. Books are in the same series when their Series is the same, ignoring capitals, accents, and spacing, whoever wrote them, so a comic with several writers is one series. Each series names its author, both authors when there are two, or "3 authors" when there are more.
  - books you set aside (DNF)
  - your currently reading list
  - if you use the matrix: matrix charts, including *Gut vs. rubric*
- **Month view:** the month's shelf, ranked by your rating (books without one follow, in the order you finished them), with the same kinds of breakdowns for that month.
- **Book details:** click any cover to see everything you logged about that book, choose its cover, and pick it for My Year in Books. With a book open, Left and Right move to the previous or next book in the same list. In the year's month-by-month strips, Up and Down move to the first book of the month before or after. In the table, the arrow keys move through the rows.
- **Find a book:** in the year view, type part of a title or author in **Find a book in [year]** to open that book's details. Finding a book doesn't filter the page or change any numbers.
- **Filters:** click a bar, a tag, an author, and so on to show only matching books. **Clear filter**, or your browser's back button, undoes it. In a month, **Show all of [year]** keeps the filter and opens the year view. The back button undoes one step at a time, newest first: after a filter and then a month, the first Back returns to the filtered year, and the next clears the filter.
- **Table:** every view ends with a collapsible table of its books. Click a column's heading to sort by it.
- **Keyboard and screen readers:** everything you can click can also be reached with Tab and used with Enter, including chart bars, tags, and the table's column headings. The matrix heatmap is one stop per row (a month, or in a month view a book), named with all of its scores. After a filter, focus moves to the "Showing only books…" line, which a screen reader reads out; after you pick a month or a year, focus stays on it.

If your file covers more than one year, a year picker appears next to the year.

### Manga and comics

Books whose **Form** is Manga, Manhwa, Manhua, Webtoon, Graphic novel, Graphic memoir, Graphic nonfiction, or Comics count like every other book: in books finished, pages read, ratings, and everything else. When a month or year includes some, the page adds detail about them, and takes nothing out of the totals:

- **A tile of their own** in the headline numbers, such as "12 manga and comics," with a count for each form. The tile uses the name that fits what you read: "manga" when that's all there is, "graphic novels" likewise, and "manga and comics" for a mix.
- **Pages read** stays the full total, and its note adds how many of those pages were manga and comics.
- **Days per book** stays the median for all books, and its note adds the median for manga and comics beside the median for other books.
- **Series** made up of manga or comics are counted in volumes ("vols. 1–5"). For any series, a dash joins only numbers that follow one another, so volumes 1, 3, and 5 read "vols. 1, 3, 5" and never suggest you read the ones between.

In images, they count in the same way, and get a few additions of their own:

- **Share images** offer an **Include manga and comics** checkbox (named for what's there, such as "Include 2 manga") when some of the books are. It starts ticked. Untick it to leave them off that image (or, in My Year in Books, every image in the set): its stats line and other counts then cover only the books shown. Your page and your sheet don't change, and the checkbox is ticked again the next time you open the dialog. A month of nothing but manga and comics has no checkbox, since leaving them off would leave nothing.
- **Volumes of one series stack** on month and year covers, so a run of volumes doesn't fill the image. See [Stacking volumes of a series](#stacking-volumes-of-a-series).
- **Genre shelves** in My Year in Books can include **Form** values, such as Manga, alongside genres and sub-genres. They're listed in a group of their own, headed Form. Nothing is added for you: a manga shelf exists only if you make one.
- **Book cards** can show **Art by** under the author, from the **Illustrator / artist** column, when it names someone other than the author. Names match however they're written, so "Sato, Ren" and "Ren Sato" are one person. It's one of the **Include** choices, on to start with and remembered like the others.

A month or year without any looks exactly as it did before, and so does a log that doesn't use the Form column. A month of nothing but one form (all manga, say) doesn't get the extra tile. Instead, the books finished tile says "all manga," and the pages note says "all in manga."

Capital letters and a final s don't matter ("graphic novels" and "mangas" both work), and "Comic book" and "Webcomic" are recognized too. Each form keeps its own name: a graphic memoir is counted as a graphic memoir, not as a graphic novel. A book with no Form, or a Form the page doesn't know, is never assumed to be prose or comics. It shows under its own name, or as "not recorded," in the Form chart. If you copied the template before version 1.1, add **Webtoon** and **Manhua** to the Form list on your Lists tab if you want them in the dropdown.

Verse and short stories aren't part of this. They show in the Form chart like any other form.

### "Check your sheet"

After each load, the page lists anything it couldn't settle, with a **Show which** list:

- statuses the page doesn't know
- books with no year
- dates it can't use, and dates it could read two ways
- Year read values that aren't a four-digit year
- Month read values it can't read
- End dates that disagree with Year read
- Month read values that don't match the End date, with where the book counts
- End dates before the Start date, and Days to read it can't use
- ratings it can't use, including any outside 0.5–5
- publication years it can't use
- duplicate Record IDs
- matrix scores it can't use, including any outside 0.5–5
- lengths, speeds, and percents it can't read
- a file that isn't saved as UTF-8
- titles that look like a volume (Vol. 2, Book 3, #4) with no Series, when your sheet has a Series column

Nothing drops out of the counts without a mention.

**Titles that look like a volume.** A title counts when "Vol.", "Vol", "Volume", "Book", or "#" comes just before a number of up to three digits, such as *Vol. 2*, *Vol.2*, *Volume 3*, *Book 0.5*, or *#4*. "Part 2", *Book II*, *Book 1984*, and *Notebook 3* don't. It's only a suggestion: if the book is part of a series, add its Series and Series #, so book cards can show the earlier books in it. If it isn't, nothing needs to change. The page never fills anything in. The Checks tab uses the same rule, so the two list the same books.

### Covers

Each book's cover comes from the first of these that has one:

1. **A cover you chose on the page.** In a book's details, paste a link to any cover image under **Choose your cover**. It's saved in your browser. To keep it everywhere, click **Copy link**, and paste it into that book's **Cover URL** cell.
2. **Cover URL** from your sheet.
3. **Found cover** from your sheet (filled from the Found covers tab).
4. **Cover lookup**, if you turned it on: Open Library, then optionally Google Books for books Open Library can't find. A book's title is sent out only when the sheet has no cover for it.
5. Otherwise, a **title card**: a colored card with the title and author. The book's details say so and link straight to the cover chooser.

**Keeping looked-up covers in your sheet** (optional): in **Settings → Advanced: keep looked-up covers in your sheet**, click **Copy found covers**, then paste once at cell **A2** of the **Found covers** tab, not in the Reading Log. The list has four columns (Record ID, title, cover link, and date) and one row for each book. Its order doesn't matter: the Reading Log's Found cover column finds each book's cover by Record ID first and then by title. Pasting also clears rows left from an earlier list. You can then turn cover lookup off and keep the covers. Two different books with the same title need Record IDs, since your sheet can't tell them apart without them; Settings names any that are left out.

**Two editions of the same title?** Give each row its own **Record ID**. Saved covers are keyed by Record ID when there is one, so each edition keeps its own. Rows without IDs that share a title and author also share a cover choice.

### Share images

Month views have a **Create My Month in Books** button at the top of the page. Choose **One image** in that dialog for the single month image; the dialog opens the way you last left it. In the year view, the same single image is available as **One image** inside **Create My Year in Books**.

- **Sizes:** post (4:5), square, or story (9:16), remembered for next time
- **Look:** Paper (light) or Ink (dark), remembered for next time and shared by the month image, the year image, and both sets
- **Resolution:** **Standard** (1080 px wide) or **Double** (2160 px wide), for covers and text sharp enough to zoom into or print. Instagram shrinks images back to 1080 px wide, so Double matters most elsewhere. One choice, remembered and shared by every kind of image.
- **Year images:** your top 10, top 20, or all books. A top 20 needs 20 rated books: with fewer, the image says how many books it shows ("20 of 76"), rated ones first, and with no ratings, "First 20." All is offered only in the sizes where every cover fits; for a big year, My Year in Books' whole shelf continues onto more images.
- **Options:** titles under covers, a stats line, rank numbers, your handle (optional and blank by default), and the word "Shelfprint" in small type (on by default; one choice shared with book cards)
- **Include manga and comics:** only when some of the books are manga or comics. See [Manga and comics](#manga-and-comics).
- **Stack volumes of a series:** when the month or year has two or more books in one series. See [Stacking volumes of a series](#stacking-volumes-of-a-series).

#### Stacking volumes of a series

When you finish several books of one series in a month or a year, they can take one place among the covers instead of one place each. Every grid of covers stacks the same way: the month and year images, My Month in Books' shelf, and in My Year in Books, The year's covers, your top reads or picks, genre shelves, and The whole shelf.

- **What stacks:** books whose **Series** is the same, ignoring capitals, accents, and spacing (the author isn't compared). **Stack manga and comics volumes in the same series** (named for what's there, such as "Stack manga volumes") is offered when the month or year has two or more volumes of a manga or comics series, and starts ticked. **Stack other books in the same series**, for novels and everything else, is offered when there are two or more of them, and starts unticked. Both are remembered, one choice for months and years.
- **How a stack looks:** the cover of the book you finished last is in front (or, when that book has no cover image, the last finished that does, so a title card goes in front only when none of them has a cover), the same size as every other cover, with up to two earlier ones peeking out above and beside it, and the number of books in the stack ("×3"). The stack sits where its first book would: in a ranked grid, its highest rated; in reading order, the first one you read. Under it, the series name and the numbers you read ("Vols. 1–3," or "Books 1–2" for novels), with a gap shown as a gap ("Vols. 1, 3").
- **Ratings under a stack:** diamonds when every rated book in it has the same rating; otherwise each rating, in series order ("4 · 4.5 · 5"), or the lowest and highest when more than four are rated ("3.5–5").
- **Every book still counts.** The stats line, the average, and every figure count each book. A volume you read twice is in the stack twice, and counted twice, but its number is listed once. The status line under the preview says how many books are in stacks and how many places they take.
- **The year's six covers stay the same books** whether or not stacking is on. Without picks of your own, they're six books spread evenly through your top reads; stacking only changes how a chosen book is drawn, as its series' stack. When two chosen books fall in one stack, the freed place goes to the book furthest from the others.
- **Rank numbers are off** while there's a stack, since a stack holds books of more than one rank. They're also off when no book on the image is rated, and a book without a rating never has one.
- **A stack holds only the books on that image.** Top reads stacks just the volumes that made it (a series with Vol. 3 rated 5 and Vols. 1–2 rated 3 shows Vol. 3 there, and all three on The whole shelf), and the year image's top 10 or 20 counts places, so a stack is one of the ten.

**Download PNG**, **Copy image**, or on phones, **Share…**. Images use the largest copy of each cover the host offers: Google Books, Amazon, Goodreads, Open Library, and WordPress (many publishers' sites) links are asked for a bigger size first (directly, or through the Share-image fallback when it's on), with the link as you pasted it as the fallback. The status line under the preview says how many covers made it in, and how many use a different image than the one you chose. Some image hosts don't allow their covers to be copied into an image. If you chose that cover on the page and your sheet has another link for the book, images use the sheet's link and say so. Otherwise the book shows a title card. The line names the books and the site. The optional **Share-image fallback** in Settings fixes this for many sites, but some, such as Books-A-Million, refuse it too; for those, use a cover link from another site.

### Image cards for one book

Open any book and click **Create image card** to make an image about that book. The book's details window is your record; the card is what you choose to show other people.

- **Layout:** **Standard** (cover, title, and your words), **Cover feature** (a large cover, for books with no writing on the card), or **Long-form** (a numbered set of up to 10 cards for a long review). Cards with words start as Standard, and switch to Long-form when the text doesn't fit on one card, unless Long-form can't fit it either; cards without words start as Cover feature. You can always switch. Tags fit in every layout, centered in Cover feature; matrix scores don't fit in Cover feature.
- **Top line style:** **Small** (the line in small capitals) or **Headline** (the line large, in the serif, with its date in smaller type beneath). With a headline, Standard and Long-form give the cover a little more room and set your words below a thin rule. Cards for finished books start with Small, and cards for books you're still reading with Headline; each choice is remembered separately.
- **Text to share:** **As written** (your Freeform thoughts), **Edit for card**, or **None**. **Edit for card** lets you shorten, tighten, or rewrite the text for that card, at any length and in either layout, or paste in a passage to quote; your sheet isn't changed. **Revert to Tracker text** puts back what's in your sheet. For a book with no Freeform thoughts, the choice is **Write for card**. Either way, the card reminds you that the text is only on that card, with a **Copy text** button so you can paste it into your sheet to keep it. A line or two, like a quick one-line take, shows in large type.
- **Present as:** **Review**, **Quotation**, or **Mixed**. The page starts from your quotation marks: text that's all in quotation marks is shown as a quotation, with a large quotation mark, the **Quotation author**, and the **Source work**. Those start as the book's author and title; change them if you're quoting someone else, such as another reviewer, or leave them blank. A quoted passage inside your own words is Mixed, which sets just the quoted part in italics. You can change it either way.
- **Include:** art by (for manga and comics; see [Manga and comics](#manga-and-comics)), rating, sub-genres and genre, reading status and date, series (such as "Moon Courier · Vol. 3" for manga and comics, or "Roads · #2"), the new-author note, reread, matrix scores, format and length, narrator, publication year, original language (only when it isn't the language you read it in), and tags (you pick which). Only what the book has is offered. Series, narrator, publication year, and original language start off. For a book you're still reading, rating and matrix scores start off on every card, and turning them on there isn't remembered. Matrix scores don't fit in Cover feature, so they're greyed out there and come back when you switch; tags fit, centered. In Long-form, matrix scores and tags are on the last card. Sub-genres and Genre each show their values. A book with sub-genres starts with just those checked; one without starts with Genre. Check both to show both, such as "Fiction · Historical fiction, Sapphic romance."
- **Top line:** the small line at the top of the card says where the book stands, from its Status and dates: "I read this in November 2026," "DNF · September 2026," or, for a book you haven't finished, "Currently reading" ("Currently listening" for an audiobook) or "Temporarily set aside" for a paused one, with the day you started when the sheet has it ("Currently reading · Started November 24"). It's on in every layout, Cover feature included, and **Reading status and date** under Include turns it off. For a book you're still reading, you can pick another top line for the card: **Just started** (with the day you started), **My next read**, **Reading update**, **Picking this back up**, or, for a book in a series, **Continuing the series** (listening wording for an audiobook), or **Finished → Starting**, for a card with a recently finished book beside it (see below). "My next read," "Picking this back up," and "Finished → Starting" leave the start date off; **Show the date** turns it off for the others, and for a DNF. To say something else, such as "Halfway through," type it in the box below. It replaces the line, isn't saved, and isn't carried to the next card; neither is the choice.
- **Label above the text:** for a book you're still reading, your words can have a small label above them: **Why I'm reading it**, **What I'm hoping for**, **Reading project**, **First impressions**, **Read with me**, or one you type. It starts at No label on every card and isn't saved. Words about a book you haven't finished never get the "My review" top line.
- **Progress:** for a book you're still reading, type a whole number from 1 to 100 in **Progress** to show "42% through" with a thin bar (an empty box, or 0, leaves it off), beside the cover in Standard and Long-form and under the details in Cover feature. It's typed for that card only, starts empty (no progress shown), and isn't saved. Shelfprint never works out progress from dates, pages, or listening time, and 100% doesn't change the book's status.
- **Earlier book in the series:** when your log has finished books in the same series (the same Series, by any author), a card in Cover feature can show one beside this book: its cover smaller, with its place in the series and "Previously read" ("#2 · Previously read") and its rating, if you tick **Show its rating**, beneath, and an arrow to this book's cover. Books with lower Series numbers are listed first, the nearest as "the one before"; books without a number follow, and without numbers nothing is called "the one before," since the page never guesses an order from titles or dates. When two books share the nearest number, neither is called "the one before." A book by another author is listed with its author's name. Books from any year count. A volume read more than once is listed once. Nothing is shown until you choose a book, and the choice isn't saved. With two covers on the card, the link under the preview lets you use an image from your device for either one: **this book's cover** or **the earlier book's cover**. If the earlier book's cover can't be included, the card says so and offers the same choices as for this book's: an image from your device, or the proxy when the Share-image fallback is off.
- **A recently finished book beside a book you're reading:** on a card for a book you're reading or have paused, the same list offers your 10 most recent finishes from the whole log, newest first by End date, so a card can say "Finished / Up next." A book with only a Month read goes with that month, after its dated books; a book read more than once is listed once, at its latest reading. The newest is marked "(latest)" unless another book was finished the same day, or it has only a month and another book was finished that month. Its caption says when you finished it, "Finished November 30" (or "Finished in November" with only a month), with its rating if you tick **Show its rating**. For a book you're reading, choosing one also makes the top line **Finished → Starting** (with no date), unless you've chosen a top line yourself on that card; choosing an earlier book in the series, or none, puts back the one from Status. A paused book keeps **Temporarily set aside**, with **Finished → Starting** in the list. When the book is also in a series, the list has two groups, **Earlier in the series** and **Recently finished**; a book can be in both, and the group you choose it from gives its caption. As with an earlier book, it shows in Cover feature only, and the choice isn't saved.
- **Personal details:** Source, How I found it, and Recommended by can name people or places, so they're left off every card until you turn them on, one card at a time. They're never remembered.
- **Footer:** your name or handle, if you want one, and the word "Shelfprint" in small type, which you can turn off.
- **Resolution:** Standard or Double, the same choice as in [Share images](#share-images).

The new-author note reads "First book I've read by this author" only for the earliest dated book marked new-to-me by that author; any others say "New-to-me author."

Nothing on a card is cut off to fit. Titles print whole, long words, links, and text without spaces wrap, quotation credits wrap, and tags wrap onto up to three rows. If something still doesn't fit at a readable size, the card can't be saved until you change something. The preview outlines what's missing where it would go ("Your text doesn't fit here," "Not enough room for the cover"), and a box above the Download button says what's wrong and offers up to three changes, such as **Switch to Standard**, **Switch to Long-form**, **Use Story 9:16**, or **Don't show the earlier book**. Each one is tried first and offered only if it alone makes the card fit, and it sets the same control you could set yourself. When your words are the problem, **Or edit the text for this card** opens the editor. If a cover's host won't let it into the image, you can use an image from your device or fetch that one cover through images.weserv.nl, for that card only. If the card could only use a different cover than the one you chose (for example, the Open Library cover still in your sheet's Found cover column), it says so and offers the same choices, or you can use the cover it found. Your saved cover choice doesn't change. Sizes, looks, and the choices under **Include** are remembered in this browser.

Text written right to left, such as Hebrew or Arabic, reads in its own order on a card, and a paragraph that starts in a right-to-left script is set from the right margin.

**On My Year in Books, My Month in Books, and the month or year image,** headings you type, your name or handle, and names from your sheet (matrix categories, tags, genres, author gender, a filter's name) are drawn whole: in smaller type, or a little narrower when that isn't enough, never shortened with "…". Titles under covers are the exception: up to three lines, as before. A longer title is cut in the middle when it ends in a volume, so the volume stays (*…Wasn't a…, Vol. 1*).

**Short titles.** Grids, charts, and images show a title of 40 characters or fewer whole (*Mistborn: The Final Empire*). A longer title loses its subtitle, the part after the first colon: *Furious Minds: The Making of the MAGA New Right* is *Furious Minds*. A volume at the end stays (*7th Time Loop, Vol 2*), and a title is never cut down to one or two characters. Book cards and book details show the whole title.

**Long-form.** The first card shows the book, and later cards repeat the title with "Continued" and a number, such as "2 / 3." Breaks fall at the end of a paragraph where they can, otherwise between sentences. If that would leave one card with much less of your text than another, a break can fall inside a sentence instead, after a semicolon, colon, or dash. Only a passage too long for one card continues onto the next between words. Each way of dividing the text is measured as the cards will be drawn, with the cover and book details on the first card and the credit, matrix scores, and tags on the last; the most even set is used. Every card in the set uses the same type size: the largest from 36 to 46 px that needs no more cards than 36 px would, made smaller only to keep a sentence from breaking between words. Your text is never cut, repeated, or changed, and nothing is added to fill a card. Matrix scores, tags, and a quotation's credit are on the last card, with the end of the text. Click a thumbnail to see each card. **Download all (ZIP)** saves the set with names that sort in order, and **Share** sends the whole set.

---

## My Year in Books

In the year view, click **Create My Year in Books** to make a set of images about your year, sized for an Instagram-style carousel: **1080 × 1350 (4:5)**, or 2160 × 2700 at Double resolution, in Paper or Ink. Text on the images is in the first person, since they're yours to post.

| Image | Shows | Appears when |
|---|---|---|
| **The year** | The year, books finished ("I've finished 138 books so far" while the year is still under way), and up to four measures (pages read, hours listened (or minutes, under an hour), books by new-to-me authors, and books in translation), with a row of covers | You finished at least one book that year |
| **My five-star reads** / **My top reads** / **My top picks** | Every book at your highest rating, in reading order. With fewer than three, it looks up to a point lower. If you've picked books yourself, exactly those instead. | Always. With no ratings or picks, it becomes **From my shelf**: books spread through the year, with no ranking. |
| **Genre shelves** *(optional, your own)* | The best of a genre you choose, such as Romantasy or Non-fiction | You add them (see below) |
| **Threads of the year** | Up to three tags that recur across your year, each with its number of books and up to four covers: suggested from your Tags, or threads you pick and name yourself (see below). Pick more than three, up to six, and they're shared between two images. | Two tags that meet the minimum for a suggestion, or any tag you pick |
| **Genres, sub-genres, and tags** *(optional)* | Top genres with bars, plus the sub-genres and tags that came up on at least two books | At least two genres, sub-genres, or tags repeat |
| **Month by month** | Three charts on the same twelve months, each headed with its total: books finished, pages read (print and ebook), and hours listened (at your listening speed). Pages and hours appear only when the year has some. The line under the heading gives the period, such as "January 1 to December 31." Manga and comics are shown in a color of their own in books and pages, with a legend, unless you tick **Count manga and comics with other books** in the box under the list. In a year that isn't over yet, by your device's date, the period ends today ("January 1 to December 13"), the month under way is lighter and marked "so far," and the months still to come are left empty. | At least six books across three or more months |
| **Gut vs. rubric** | Comparing your overall ratings with your scoring criteria (your matrix columns, counted: "my five scoring criteria"), out of 5: your average overall rating beside your average rubric score across the books with both, and how often your rating was higher, the same, or lower (compared exactly, nothing rounded first). Then your average on each criterion, and the highest rubric score. Scores show one decimal. | At least five books with every matrix score |
| **When gut and rubric disagree** | Where your overall ratings and rubric scores differed most: the books rated furthest above their rubric scores ("Gut above rubric") and furthest below ("Gut below rubric"), with how far ("+0.8"), when a book is half a point or more off. Each shows "Rating 4.0 · Rubric 3.5." Books exactly the same distance off tie, and all are shown: one large, two or three side by side, four to six as small covers, seven or more counted. | A book rated half a point or more from its rubric score |
| **My reading profile** *(optional)* | As in My Month in Books, for the year, on one image. Each list shows up to eight rows before adding the rest together; rows close up so all three sections fit. | At least five books, and two sections to show |
| **Standouts** *(optional)* | As in My Month in Books, with **your pick of the year**, kept for that year only. Instead of how far into a series a book was, the year names its **most-read series**: the series with the most books finished that year (at least three), shown with its latest book's cover. Two series tied share the spot, as two books do; three tied are all named, each shown as a small stack of its books ("4 books each this year"), whether or not stacking is on; four or more, and the spot is left out. | At least two books with page counts, audiobooks with a length, or publication years, or three books in one series |
| **A year in series** *(optional)* | Up to four series, each as a stack of its books finished that year, with its authors, the books or volumes read ("Books 1–2, 4"), their ratings in series order, and the pages read and hours listened, never added together. Books without a page count or length are counted on the image. Suggested: the series with the most books that year (at least two), ties to the higher average rating; or series you pick (see below). Any series counts, novels as much as manga. | A series with two or more books that year, or one you pick |
| **Notes from my reading year** *(optional)* | Your own words about the year, as for a month, kept in your browser for that year. A long note continues onto more images. | You've written something |
| **The whole shelf** | Every book you finished, in reading order, at the end of the set, after the story of the year. Up to 60 covers fit one image; past that, they go eight across, up to six rows an image, with the rows shared out evenly between the images (112 covers are 40, 40, and 32), so the last isn't left nearly empty. | Always |

**How the top images choose books.** There's no hidden ranking:

- **Without picks,** the image shows every book at your top rating. If fewer than three books share it, the image widens in half-star steps, up to one star lower, and says so: "Rated 4 and up". Matrix averages are never used to choose or order these books.
- **With picks,** the image shows the books you picked, in the order you picked them. Ratings play no part.
- **To pick books** (up to 10), use the checklist for that image in the My Year in Books panel, or **Include in my top picks** in any book's details.

**How Threads of the year chooses tags.** A thread is a tag on at least three books, or on 3% of the year's books, rounded up, whichever is more (five books in a year of 138), from at least three different titles or series, so ten volumes of one manga don't make a thread. Of the tags that meet that, the image suggests the three on the most titles or series (then the most books, then alphabetical). It skips a tag that's also a Genre, Sub-genre, or Form value in your log, and one with more than half its books in a thread it suggested already, so two names for one strand of reading don't take two places. How often a tag comes up says nothing about how much it tells you, so the suggestions are a start, not a verdict. With that image showing, the panel under the list lets you:

- **Pick your own threads** (up to six). Ticking, renaming, or choosing covers for a suggested thread makes the suggestions your picks, with that change. **Show tags below the minimum** lists every tag on two or more books, and a tag you pick below the minimum is shown, with a note that you chose it. **Go back to the suggestions** forgets your picks.
- **Name each thread.** "Utopia" can be "The making of civilizations." The image's notes keep the tag's name.
- **Choose its covers** (up to four). Otherwise they're its highest-rated books, one per title or series, the first read when ratings tie or are missing, in reading order. With stacking on, a cover from a series shows that series' stack of the thread's books. When a thread on an image has four covers, every thread on that image is spaced for four across the width; otherwise they're spaced for three.

Threads are kept for each year separately. Genres, sub-genres, and tags, the image Threads of the year replaced in the usual set, is still offered, off until you tick it.

**Choosing series for A year in series.** With that image showing, tick series in the panel under the list, up to eight; more than four are shared between two images. Ticking or unticking a suggested series makes the suggestions your picks, with that change. **Show series with one book this year** lists the rest, and **Go back to the suggestions** forgets your picks. Picks are kept for each year.

**Genre shelves.** Click **Add a shelf…**, and tick one or more **Genre** or **Sub-genre(s)** values. When the year includes manga or comics, **Form** values are offered too, in a group of their own. A book goes on the shelf if it matches any of them, so "Romantasy" and "Romantic fantasy" can share one shelf, and so can "Fantasy" and "Manga." You can give the shelf its own name. Each shelf follows the same rules as the top image, with its own separate picks.

**You can see how every image was made.** Open **What … is based on** under the list of images to see:

- the columns used and the rule applied
- any cut-offs
- any books left out, such as books with no year

**Arranging the set.** Use the checkboxes to include or leave out images, and the ↑ ↓ buttons to reorder them. Your choices, picks, and shelves are saved in your browser for each year.

**Renaming an image.** Under the list, **Heading on this image** shows the image's usual heading in grey. Type your own to use it instead, such as "The shape of my reading"; leave it blank, or click **Use "…"**, to go back to the usual one. A heading that runs onto more images adds ", continued." The year image's heading is the year itself, so it has no box, and genre shelves are named in their own editor. Headings are saved with the rest of the set's choices.

**Exporting:**

- **Download this image:** one PNG.
- **Download all (ZIP):** every image, numbered in order: `my-year-in-books-2026.zip`, containing `my-year-in-books-2026-01.png`, `-02.png`, and so on. The ZIP is made in your browser. A progress line counts the images as they're made.
- **On phones, Share all…** makes the images first. Then tap **Share 7 images** (or however many there are) to open your share sheet. Phones only allow the share sheet right after a tap, so this is two steps.

**Filters and manga and comics.** My Year in Books covers the books the page is showing. With a filter on, every image in the set is about the filtered books, and the line at the top of each image says so the way a person would, such as "MY 2026 IN BOOKS · FANTASY," "· BY WOMEN," "· ORIGINALLY IN JAPANESE," "· PUBLISHED BY SEVEN SEAS," or "· NARRATED BY STEVEN PACEY." (The single image names it the same way in its stats line.) A filter that may name a person (Recommended by, How I found it, Source) shows as "Selected books" unless you tick **Show "…" on the images**. **Include manga and comics** works here too: untick it to leave them out of every image in the set.

---

## My Month in Books

In a month view, click **Create My Month in Books** to make a set of images about that month: the same size, looks, and resolution as My Year in Books, and the same ways to arrange, check, and export it.

| Image | Shows | Appears when |
|---|---|---|
| **The shelf** | Every book you finished that month, highest rated first, then any without a rating in the order you finished them, each with its rating and title. The line under the month gives the number of books and your average rating, noting how many were rated when some weren't. Volumes of one series can [stack](#stacking-volumes-of-a-series). Continues onto further images above 18 books (a stack counts as one), with the highest rated on the first image and never at a smaller size than the rest. | You finished at least one book that month |
| **My month in numbers** | Up to four measures (pages read, hours or minutes listened, books by new-to-me authors, and books in translation; when fewer than four apply, such as in a month of only audiobooks, the average rating, pages per book, hours per audiobook, or days per book fill out the four), a chart of genres (or formats, when there's only one genre), and up to three tags that came up on at least two books, each with its number of books | At least two of those things to show, besides the number of books (the averages that fill out the four don't count) |
| **Threads of the month** *(optional, off until you tick it)* | Up to eight tags that came up on at least two books, most first, as you spelled them, with bars for how many of the month's books have each | At least two tags each on two or more books |
| **Gut vs. rubric** *(optional)* | For the month's books: your average on each of your scoring criteria (your matrix columns), the highest rubric score (a book's Matrix Average), and the book whose overall rating is furthest from its rubric score ("Gut above rubric" or "Gut below rubric"). Scores show one decimal, in the year's words. | At least three books that month with every matrix score |
| **My reading profile** *(optional)* | A closer look at the month's books, in up to three sections the month can support: format, publication decades, and original languages. **Author gender** and **books marked as by BIPOC authors** appear only if you switch them on, in the box under the list; either takes one section's place. Books with no year or language are counted on the image, a list too long for the room ends with the rest added together ("Earlier"), every original language gets its own row unless there's truly no room, and author gender is never added together. Format is left out when My month in numbers already charts it. | At least 5 books and two sections to show |
| **Standouts** *(optional)* | A few books that stood apart, each with its cover and the plain fact: **your pick of the month** (chosen from a menu under the list, kept for that month only), the **longest read** (pages, print and ebook), the **longest audiobook** (by its Audio length, with your listening time at your speed under it unless you hide it), the **oldest** and **newest book** (publication year), and the book **furthest into a series** (highest Series #, from book 3 on). Up to six, with the words centered beside each cover. Nothing about ratings or speed. A book appears once: if it holds another spot too, that's said under it ("Also my longest read: 612 pages"), a tie between two names the other book, and a spot three or more books share is left out. | At least two standouts |
| **Notes from my reading life** *(optional)* | Your own words, typed in the box that appears under the list when this image is on, set as large as fits. A long note continues onto more images. | You've written something. The note is for that month alone, kept in your browser until you clear the box. It isn't saved in your sheet, and it isn't sent anywhere. |

Books count toward the month they were finished in, the same as on the page, so a book you finished this month may have been started earlier. Its pages and listening time count here in full.

- **One image** in the same dialog makes the single month image, as before. The dialog remembers which you chose last.
- **Optional images** start switched off. Tick one to add it to the set.
- **Restore the usual images and order** appears under the list once you've changed which images are included or their order, and puts them back.
- **Arranging the set:** your choices of which images to include, their order, and any headings you've typed are saved once for every month, separately from My Year in Books. If you rename The shelf, the month moves up to the line at the top, so the image still says which month it is.
- **Exporting:** `my-month-in-books-2026-11.zip`, containing `my-month-in-books-2026-11-01.png`, `-02.png`, and so on.
- **Filters and manga and comics** work as they do in My Year in Books: the set covers the books the page is showing, and the line at the top of each image names the filter.

---

## Privacy and outside connections

Your reading log is read and kept in your browser. Shelfprint has no server, no account, no database, and no analytics, so there's nowhere for your log to be sent.

A few optional features reach outside services to fetch images or fonts. Each one is listed under **Privacy & outside connections** on the first screen and in **Settings**, with exactly what it sends. Anything that would send information about your books is **off** until you turn it on.

| Setting | Default | What it sends, and to whom |
|---|---|---|
| **Use cover links from my sheet** | On | Loads only the image links in your sheet's Cover URL and Found cover columns, plus any link you paste on a book. |
| **Look up covers** | Off | Each book's title, author, and ISBN, to [Open Library](https://openlibrary.org), the Internet Archive's nonprofit book catalog. Only for books without a cover in your sheet. Results are remembered in your browser. |
| **Also try Google Books** | Off | For books Open Library can't find: the title and author, to Google Books. |
| **Share-image fallback** | Off | When a cover's host won't let it be copied into a share image: that image's address, to [images.weserv.nl](https://images.weserv.nl). |
| **Web font** | On | Loads the Newsreader typeface from Google Fonts. Sends nothing about your books. Off uses Georgia. |

Turning a setting off stops those requests.

---

## What's saved in your browser

All of these live in your browser's local storage, on that device only. Nothing syncs between devices, and clearing your browser's site data removes them. If the browser won't save them (its storage is full, or blocked), choices you make still apply until you close the page; they just aren't remembered next time.

- The last CSV you loaded, its file name, and when it was saved
- Your Settings choices
- Covers you picked for individual books, and remembered cover-lookup results
- Your share-image handle
- Image card choices: size, look, what to include, and whether the "Shelfprint" credit shows. Personal details are never remembered.
- My Year in Books choices for each year: image order, images switched off, top picks, threads, series, genre shelves, and notes
- My Month in Books choices, one set for every month: image order and images switched off, and whether a month's share dialog opens as a set or one image
- The month and year images' size, and their look (Paper or Ink), which My Year in Books and My Month in Books share

**To remove what's saved,** click **Forget the saved data** at the bottom of the page. **Forget the log** removes your log and leaves everything else on this list. **Forget everything…** removes all of it, notes and picks included, after asking once more. Neither can be undone, and neither touches your sheet. If you load from a published sheet, forgetting only the log brings it back from that link.

Your sheet is the permanent record. To keep a picked cover for good, copy its link into your sheet's Cover URL column. To keep looked-up covers, use **Copy found covers**.

**Books read more than once.** Log each read on its own row. Each one counts in every total and has its own place on a month's shelf and on The whole shelf. Where My Year in Books chooses books, such as My five-star reads or One image's Top 10 and Top 20, a book is shown once, with "Read 3 times" under its title. Standouts and Threads of the year also count it as one book, by its title and author. You don't need a Record ID for a reread. Add one to each row only if you want to give each read its own cover, or pick one read rather than the book; the lists you pick from then show each read with its finish date.

**Saved choices follow the book's Record ID, or its title and author.** A picked cover, a top pick, or a place on a shelf is tied to the book's **Record ID** when the row has one, and otherwise to its title and author. If you change a title or author in your sheet, or add a Record ID to a row later, the page no longer matches those choices to that book. For a picked cover, it offers to carry the old choice over; picks and shelves need choosing again. If you expect to edit titles, give rows a Record ID when you log them, and don't change it.

**Safari can clear saved data.** Safari, on iPhone, iPad, and Mac, may delete what a site has saved, including the copy of your log and all of the choices above, if you use Safari for seven days without opening the page. Your sheet isn't affected: load your CSV again to bring your books back. Choices that live only in the browser, such as picks and picked covers, would need making again, so keep cover choices in your sheet's Cover URL column.

---

## Hosting your own copy

`shelfprint.html` is a single self-contained file. You can:

- open it straight from your computer, or
- put it on any static host, such as **GitHub Pages**.

**Copy image** and phone sharing work most reliably when the page is served over https rather than opened as a local file.

**If you copy the whole repository** to host it, `shelfprint.html` is the only file you need. `index.html`, `app/`, `site/`, `guide/`, `sitemap.xml`, `robots.txt`, and `CNAME` belong to shelfprint.org: remove `CNAME`, or GitHub Pages will try to serve your copy at that address, and replace `index.html` with a page of your own or a link to `shelfprint.html`.

**Defaults for your copy.** The `SETTINGS` block at the top of the file sets the starting choices:

```js
const SETTINGS = {
  handle: "",               // optional default handle for share images
  lockSettings: false,      // true = readers can see the connections but can't change them
  coverUrls:   true,        // show Cover URL / Found cover images from the sheet
  coverLookup: false,       // Open Library cover lookup
  googleBooks: false,       // also try Google Books (only with coverLookup)
  exportProxy: false,       // share-image fallback through images.weserv.nl
  webFont:     true,        // Newsreader from Google Fonts
  dataUrl:     ""           // optional published-CSV link to load on open
};

const TEMPLATE_URL = "…";   // the "Make a copy" link shown on the welcome screen
const SOURCE_URL = "";      // "Guide and source" link on the welcome screen and in the footer; fills itself in
```

Readers can change these in **Settings**, saved in their own browser, unless `lockSettings` is `true`. That's useful when you set the page up for someone else, such as a library or a classroom, and want the connections fixed.

---

## Versions and what stays stable

Shelfprint uses [semantic versioning](https://semver.org). The version in use appears at the bottom of the page, and [CHANGELOG.md](CHANGELOG.md) lists what changed in each one.

From 1.0 on, three things stay stable through every 1.x version:

- **Your sheet.** Every Reading Log column the page reads by name keeps being read under that name. New columns are optional, and if a column is ever renamed, its old name keeps working too. A sheet that works with 1.0 works with every 1.x version.
- **What's saved in your browser.** Picked covers, top picks, threads, series, genre shelves, notes, My Year in Books choices, image card choices, Settings, and the saved copy of your log carry forward to each new 1.x version.
- **The `SETTINGS` block**, for anyone hosting their own copy. Existing settings keep their names and meanings.

How the pages and images look can keep improving within 1.x: layouts, card designs, wording, and new features. A change that would break one of the three promises above would be version 2.0, and the changelog would say what to do.

---

## Troubleshooting

**A book isn't showing up in its year.** Look at **Check your sheet** at the top of the page, or the **Checks** tab. A Finished or DNF book needs an End date, or a Month read plus a four-digit Year read.

**Lots of books "aren't in any year" after updating.** Earlier versions guessed a year for books with only a Month read. The current version doesn't. Fill in **Year read** for those rows. The Checks tab lists them under *Month read with no year*.

**Covers are missing from the share image but show on the page.** Some image hosts don't allow their images to be copied into a picture. Turn on **Share-image fallback** in Settings, or use a cover link from another host. Some hosts, such as Books-A-Million, refuse the fallback too, so for those only another link works. Those books show title cards in the meantime, and the line under the preview names them.

**"1 cover is still loading."** An image waits about 10 seconds for covers that are slow to arrive or still being looked up, then goes ahead with title cards for those books. It updates by itself when they arrive, so wait for that before you download if you want every cover. If a cover's host isn't answering, the page says so; close the window and open it again to try once more.

**"Sharing didn't work here."** Sharing needs a browser that supports it, and works best when the page is opened from a website (https) rather than a saved file. Use **Download this image**, **Download all (ZIP)**, or **Download PNG** instead.

**A Checks count says "Check failed."** A helper formula returned an error. Your books aren't affected, and the page's own **Check your sheet** report still works.

If your copy of the template is from before version 1.2.1, the usual cause is a row deleted from the Reading Log or TBR. (Clearing a row never caused it.) The Series tab's Read this year column may show errors too. If you only just deleted the row, undo it. Otherwise, repair your sheet from a fresh copy of the template:

1. In both spreadsheets, show the hidden `_ChecksData` tab.
2. Copy every cell of the fresh `_ChecksData` tab, and paste it at cell A1 of yours.
3. Copy three calculated columns the same way, from row 3 down: **Read this year** and **Next access** on the Series tab, and **Found cover** on the Reading Log. Paste each at row 3 of the same column in your sheet.

After that, deleting rows is safe. These steps assume you haven't added, removed, or moved columns on the Reading Log or TBR. If you have, the pasted formulas would read the wrong columns: move your books into a fresh copy of the template instead.

In a newer copy, the hidden `_ChecksData` tab was probably changed. Paste it over from a fresh copy, as in steps 1 and 2.

**Books added at the top of a tab are left out.** In a copy of the template from before version 1.26.1, inserting rows at the first row of the Reading Log, TBR, Series tab, or Found covers moves some helper ranges past the new rows. The Series tab's Last read # and several checks then skip those books, without showing an error. Inserting lower down, or adding books at the bottom, was never affected. To repair your sheet from a fresh copy of the template:

1. In both spreadsheets, show the hidden `_ChecksData` tab.
2. Copy every cell of the fresh `_ChecksData` tab, and paste it at cell A1 of yours.
3. Copy three calculated columns the same way, from row 3 down: **Last read #** on the Series tab, and **How I found it** and **Recommended by** on the Reading Log. Skip a Reading Log column where you've typed your own entries over the formulas, or paste only into its empty cells.

As with "Check failed" above, these steps assume you haven't added, removed, or moved columns on the Reading Log or TBR.

**`#NAME?` in Excel.** Your Excel version is older than 2019. Use Microsoft 365, Excel 2019 or later, Google Sheets, or LibreOffice.

**Matrix Average is blank.** Every matrix score in the row must be filled in.

---

## Known limits

- The template supports about **998 books** per sheet (Reading Log rows 3–1000).
- My Year in Books and My Month in Books images are **4:5** only. The single share image also offers square and story sizes.
- Picks, genre shelves, picked covers, and other choices are saved **per browser**. They don't move between devices, and Safari may clear them after seven days without a visit. See [What's saved in your browser](#whats-saved-in-your-browser).
- The Excel template needs **Excel 2019 or Microsoft 365**. A separately supplied `.ods` version is available for LibreOffice Calc; its major functions and CSV export/import workflow have been tested, but not every feature and edge case.
- Cover lookup depends on Open Library's (and optionally Google Books') catalog. New, indie, and self-published books are the most likely to need a Cover URL.

---

## License

Shelfprint (the page, the spreadsheet template, and this README) is released under the [MIT License](LICENSE). You're free to use, change, and share it, including in your own projects, as long as you keep the copyright and license notice. The fingerprint icon is used under a separate purchased royalty-free license from The Noun Project. It is not included under Shelfprint's MIT License.

---

## Credits

- Cover lookup: [Open Library](https://openlibrary.org) (Internet Archive) and, optionally, [Google Books](https://books.google.com)
- Typeface: [Newsreader](https://fonts.google.com/specimen/Newsreader) via Google Fonts. The front page at shelfprint.org serves its own copy of the font file, under the SIL Open Font License (`site/newsreader-LICENSE.txt`).
- Optional share-image fallback: [images.weserv.nl](https://images.weserv.nl)
- Fingerprint favicon: licensed from The Noun Project under a purchased royalty-free license; attribution is not required.
- Some formulas and most html generated by Claude Opus 5.5, reviewed by GPT 6.

Shelfprint is made by NDSR.
