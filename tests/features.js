// Checks of single features, each stated as what a reader should see. Run after changing the page:
//   node features.js [path-to-html]
// SHELFPRINT_BROWSER=webkit or firefox runs them in that browser instead of Chromium.
// The books are invented. Outside requests are blocked.
const playwright = require("playwright");
const BROWSER = process.env.SHELFPRINT_BROWSER || "chromium";
if (!["chromium", "webkit", "firefox"].includes(BROWSER)) { console.error(`SHELFPRINT_BROWSER should be chromium, webkit, or firefox, not "${BROWSER}".`); process.exit(1); }
const path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "shelfprint.html"));

const csv = rows => rows.map(r => r.map(v => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(",")).join("\n");
const HEAD = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Series", "Series #", "Audience", "Form", "Format", "Page count", "Illustrator / artist"];
// [title, author, start, end, series, #, audience, form, format, pages]
const book = (t, a, start, end, series, n, audience, form, format, pages) => [t, a, "Finished", start, end, "Fiction", 4, series, n, audience, form, format, pages, ""];
const ROWS = [
  book("The Long Winter Road", "Hale, Ann", "2025-01-01", "2025-01-12", "Roads", 1, "Adult", "Prose", "Print", 400),
  book("The Short Summer Road", "Hale, Ann", "2025-01-13", "2025-01-25", "Roads", 2, "Adult", "Prose", "Print", 350),
  book("Moon Courier 1", "Sato, Ren", "2025-01-26", "2025-01-27", "Moon Courier", 1, "Seinen", "Manga", "Print", 190),
  book("Moon Courier 2", "Sato, Ren", "2025-01-27", "2025-01-28", "Moon Courier", 2, "Seinen", "Manga", "Print", 200),
  book("Moon Courier 3", "Sato, Ren", "2025-02-01", "2025-02-02", "Moon Courier", 3, "Seinen", "manga", "Ebook", 210),
  book("A Quiet Field", "Okoro, Bea", "2025-02-03", "2025-02-20", "", "", "Adult", "Prose", "Print", 300),
  book("Paper Harbor", "Lind, Mo", "2025-03-01", "2025-03-03", "", "", "Adult", "Graphic Novel", "Print", 240),
  book("Tower Nine 1", "Kim, Jae", "2025-03-04", "2025-03-05", "", "", "", "Manhwa", "Ebook", 180),
  book("Verses for Rain", "Poe, Tess", "2025-03-06", "2025-03-09", "", "", "Adult", "Verse", "Print", 90),
  book("Moon Courier 4", "Sato, Ren", "2025-04-01", "2025-04-02", "Moon Courier", 4, "Seinen", "Manga", "Print", 200),
  book("Moon Courier 5", "Sato, Ren", "2025-04-03", "2025-04-04", "Moon Courier", 5, "Seinen", "Manga", "Print", 200),
  book("Ink Days", "Roe, Sam", "2025-05-01", "2025-05-02", "", "", "Adult", "Comic books", "Print", 120),
  book("Scroll Down", "Park, Min", "2025-05-03", "2025-05-04", "", "", "Young adult", "Webtoons", "Ebook", 150),
  book("Plain Prose", "Hale, Ann", "2025-05-05", "2025-05-15", "", "", "Adult", "Prose", "Print", 280)];
const MIXED = csv([HEAD, ...ROWS]);
const EDGES = csv([HEAD,
  book("Drawn Life", "Bell, Ali", "2025-01-01", "2025-01-02", "", "", "", "Graphic memoir", "Print", 200),
  book("Drawn Facts", "Bell, Ali", "2025-01-03", "2025-01-04", "", "", "", "Graphic non-fiction", "Print", 150),
  book("Drawn Story", "Bell, Ali", "2025-01-05", "2025-01-06", "", "", "", "Graphic novel", "Print", 180),
  book("Drawn Life 2", "Bell, Ali", "2025-02-01", "2025-02-02", "", "", "", "Graphic memoirs", "Print", 200),
  book("Drawn Life 3", "Bell, Ali", "2025-02-03", "2025-02-04", "", "", "", "graphic memoir", "Print", 210),
  book("Gap Saga 1", "Sato, Ren", "2025-03-01", "2025-03-02", "Gap Saga", 1, "", "Mangas", "Print", 190),
  book("Gap Saga 3", "Sato, Ren", "2025-03-03", "2025-03-04", "Gap Saga", 3, "", "Manga", "Print", 190),
  book("Other 1", "Kim, Jae", "2025-03-05", "2025-03-06", "", "", "", "Manhwas", "Print", 190),
  book("Roads 1", "Hale, Ann", "2025-03-07", "2025-03-20", "Roads", 1, "", "Prose", "Print", 300),
  book("Gap Saga 5", "Sato, Ren", "2025-04-01", "2025-04-02", "Gap Saga", 5, "", "Manga", "Print", 190),
  book("Roads 3", "Hale, Ann", "2025-05-01", "2025-05-12", "Roads", 3, "", "Prose", "Print", 320),
  book("No Form Given", "Hale, Ann", "2025-05-13", "2025-05-20", "", "", "", "", "Print", 250),
  book("Stapled Thing", "Roe, Sam", "2025-05-21", "2025-05-22", "", "", "", "Zine", "Print", 30),
  book("Gap Saga 6", "Sato, Ren", "2025-06-01", "2025-06-02", "Gap Saga", 6, "", "Manga", "Print", 190),
  book("Extra 1", "Sato, Ren", "2025-06-03", "2025-06-04", "", "", "", "Comics", "Print", 100),
  book("Extra 2", "Sato, Ren", "2025-06-05", "2025-06-06", "", "", "", "Webtoon", "Print", 100)]);
// the same kind of log from a reader who doesn't record Form or Audience
const NO_FORM = csv([HEAD, ...ROWS.slice(0, 6)].map(r => r.filter((_, i) => i !== 9 && i !== 10)));

let failed = 0;
const check = (what, ok, got) => { console.log(`${ok ? "  ok  " : "  FAIL"}  ${what}${ok ? "" : `\n          got: ${got}`}`); if (!ok) failed++; };

(async () => {
  const browser = await playwright[BROWSER].launch();
  if (BROWSER !== "chromium") console.log(`Running in ${BROWSER}.`);
  const open = async text => {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    p.on("pageerror", e => check("no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + HTML);
    await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
    await p.waitForTimeout(700);
    return p;
  };
  const tiles = p => p.$$eval(".tiles .tile", ts => ts.map(t => ({ v: t.querySelector(".v").textContent, l: t.querySelector(".l").textContent, n: t.querySelector(".n").innerText.replace(/\n/g, " | ") })));
  const tile = async (p, label) => (await tiles(p)).find(t => t.l === label);
  // go to a month or the year, and wait until the page has redrawn (Firefox can take longer than Chromium)
  const month = async (p, m) => {
    const was = await p.evaluate(m => { const f = document.querySelector("#main > *"); if (f) f.dataset.was = "1"; const same = location.hash.slice(1) === m; location.hash = m; return !same && !!f; }, m);
    if (was) await p.waitForFunction(() => document.querySelector("#main > *") && !document.querySelector("#main [data-was]"), null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
  };
  const cards = p => p.$$eval("#main .card h3", hs => hs.map(h => h.textContent));
  const show = t => JSON.stringify(t);
  const times2 = (st, t) => st.filter(x => x === t).length;
  // Clear filter steps back in the browser's history to undo the filter; Firefox can finish that step after the next
  // action has started, and so undo it. Wait for the step (or a moment, when there was none).
  const clearFilter = p => p.evaluate(() => new Promise(done => {
    addEventListener("popstate", () => setTimeout(done, 50), { once: true });
    setTimeout(done, 1500);
    [...document.querySelectorAll(".filterbar .btn")].find(b => b.textContent === "Clear filter").click();
  }));
  const filterNote = p => p.$$eval(".filterbar", bars => bars.map(b => b.innerText).find(t => /Clear filter/.test(t)) || "");

  console.log("Manga and comics: a log with prose, manga, a graphic novel, manhwa, comics, and a webtoon");
  let p = await open(MIXED);
  let t = await tile(p, "manga and comics");
  check("the year has a tile counting them all", t && t.v === "9", show(await tiles(p)));
  check("its note breaks the count down by form", t && t.n === "5 manga · 1 comic · 1 graphic novel · 1 manhwa · 1 webtoon", show(t));
  check("books finished still counts every book", (await tiles(p))[0].v === "14", show((await tiles(p))[0]));
  t = await tile(p, "pages read");
  check("pages read is still the full total", t && t.v === "3,110", show(t));
  check("its note says how many pages were manga and comics", t && t.n === "across 14 books in print or ebook · 1,690 in manga and comics", show(t));
  t = await tile(p, "days per book (median)");
  check("pace compares manga and comics with other books", t && /\| manga and comics: 1 · other books: 11$/.test(t.n), show(t));
  check("a Form chart and an Audience chart are shown", (await cards(p)).includes("Form") && (await cards(p)).includes("Audience"), show(await cards(p)));
  const series = await p.$$eval("#main ul.list li", ls => ls.map(l => l.innerText.replace(/\s+/g, " ")));
  check("a manga series is counted in volumes", series.some(s => /^Moon Courier · Ren Sato vols\. 1–5 /.test(s)), show(series));
  check("a prose series is still counted in books", series.some(s => /^Roads · Ann Hale books 1–2 /.test(s)), show(series));
  await p.evaluate(() => [...document.querySelectorAll("svg .hit.click")].find(h => /Filter: Manga/.test(h.getAttribute("aria-label") || "")).dispatchEvent(new MouseEvent("click", { bubbles: true })));
  await p.waitForTimeout(400);
  check("clicking Manga in the Form chart filters the page", /form Manga/.test(await filterNote(p)) && (await tiles(p))[0].v === "4", (await filterNote(p)) + show((await tiles(p))[0]));
  await clearFilter(p);

  await month(p, "2025-jan");
  t = await tile(p, "manga");
  check("a month with only manga among them says “manga”", t && t.v === "2" && t.n === "of 4 books finished", show(await tiles(p)));
  t = await tile(p, "pages read");
  check("that month's pages note names manga", t && / · 390 in manga$/.test(t.n), show(t));
  await month(p, "2025-mar");
  t = await tile(p, "manga and comics");
  check("a month with a graphic novel and manhwa says “manga and comics”", t && t.v === "2" && t.n === "1 graphic novel · 1 manhwa", show(await tiles(p)));
  await month(p, "2025-apr");
  check("a month of nothing but manga has no separate tile", !(await tiles(p)).some(x => /manga|comics/.test(x.l)), show(await tiles(p)));
  check("but books finished says they were all manga", (await tiles(p))[0].n === "all manga · 0 rated 4.5 or higher", show((await tiles(p))[0]));
  check("and so does its pages note", (await tile(p, "pages read")).n === "across 2 books in print or ebook · all in manga", show(await tile(p, "pages read")));
  await month(p, "2025-may");
  t = await tile(p, "comics and graphic novels");
  check("“Comic books” and “Webtoons” are recognized", t && t.v === "2" && t.n === "1 comic · 1 webtoon", show(await tiles(p)));
  await month(p, "2025-feb");
  t = await tile(p, "manga");
  check("one volume reads “1 manga”, and lower-case “manga” in the sheet counts", t && t.v === "1", show(await tiles(p)));
  await p.evaluate(() => document.querySelector("button.book").click());
  await p.waitForTimeout(300);
  const dl = await p.$eval("#bookm-body", e => e.innerText);
  check("a book's details show its Form and Audience", /Form\s+(Prose|manga)/i.test(dl) && /Audience\s+(Adult|Seinen)/.test(dl), dl.slice(0, 300));
  await p.context().close();

  console.log("\nNames, gaps, and blanks");
  p = await open(EDGES);
  await month(p, "2025-jan");
  t = await tile(p, "comics and graphic novels");
  check("a graphic memoir and graphic non-fiction keep their own names", t && t.n === "1 graphic memoir · 1 graphic nonfiction · 1 graphic novel", show(await tiles(p)));
  await month(p, "2025-feb");
  check("a month of only graphic memoirs says so, without an extra tile", (await tiles(p))[0].n.startsWith("all graphic memoirs") && !(await tile(p, "graphic memoirs")), show(await tiles(p)));
  check("its pages note names them too", /· all in graphic memoirs$/.test((await tile(p, "pages read")).n), show(await tile(p, "pages read")));
  await month(p, "2025-mar");
  t = await tile(p, "manga and comics");
  check("“Mangas” and “Manhwas” are recognized", t && t.n === "2 manga · 1 manhwa", show(await tiles(p)));
  await month(p, "2025-apr");
  check("a month with one manga volume and nothing else says “manga”", (await tiles(p))[0].n.startsWith("manga"), show((await tiles(p))[0]));
  await month(p, "2025-may");
  check("a prose-only month has no manga tiles or notes", !/manga|comics|graphic/i.test(show(await tiles(p))), show(await tiles(p)));
  await month(p, "2025-year");
  const gaps = await p.$$eval("#main ul.list li", ls => ls.map(l => l.innerText.replace(/\s+/g, " ")));
  check("skipped volumes are shown as gaps, not a range", gaps.some(s => /^Gap Saga · Ren Sato vols\. 1, 3, 5–6 /.test(s)), show(gaps));
  check("a prose series with a gap is listed the same way", gaps.some(s => /^Roads · Ann Hale books 1, 3 /.test(s)), show(gaps));
  const formCard = await p.$$eval("#main .card", cs => cs.filter(c => c.querySelector("h3")?.textContent === "Form").map(c => c.innerText.replace(/\s+/g, " "))[0]);
  check("a book with no Form is “not recorded”, not counted as prose", /Prose\s*2(?!\d)/.test(formCard) && /1 not recorded\./.test(formCard), formCard);
  t = await tile(p, "manga and comics");
  check("an unrecognized Form (a zine) isn't counted as manga or comics", t.v === "12" && !/zine/i.test(t.n) && (await tiles(p))[0].v === "16", show(t));
  await p.context().close();

  console.log("\nA log that doesn't record Form or Audience");
  p = await open(NO_FORM);
  const all = await p.$eval("#main", e => e.innerText);
  check("nothing about manga or comics appears", !/manga|comics|graphic novel|vols?\./i.test(all), all.match(/.{0,40}(manga|comics|graphic novel|vols?\.).{0,40}/i)?.[0]);
  check("no Form or Audience chart is shown", !(await cards(p)).some(h => h === "Form" || h === "Audience"), show(await cards(p)));
  check("the pages note is the usual one", (await tile(p, "pages read"))?.n === "across 6 books in print or ebook", show(await tile(p, "pages read")));
  await p.context().close();

  // ---------- images (1.2.0) ----------
  const shareReady = async p => { await p.waitForTimeout(150); await p.waitForFunction(() => !document.querySelector("#share-dl").disabled, null, { timeout: 15000 }); await p.waitForTimeout(100); };
  const shareCanvas = p => p.$eval("#share-canvas", c => c.toDataURL("image/png"));
  // the month's dialog opens as a set (My Month in Books) until the reader chooses One image; these checks are about the one image
  const openMonthShare = async p => { await p.click("#share-open"); await shareReady(p); await p.$eval('input[name=smode][value=single]', i => i.click()); await shareReady(p); };
  const closeShare = async p => { await p.click("#share [data-close]"); await p.waitForTimeout(250); };
  const comicsBox = p => p.evaluate(() => { const l = document.querySelector("#s-comics-f"); return l ? { text: l.textContent, on: l.querySelector("input").checked, shown: !l.closest("[hidden]") } : null; });
  const shareStatus = p => p.$eval("#share-status", e => e.textContent);

  console.log("\nThe month image, with manga and comics");
  p = await open(MIXED);
  await month(p, "2025-jan");
  await openMonthShare(p);
  let box = await comicsBox(p);
  check("a month with manga offers “Include 2 manga”, ticked", box && box.text === "Include 2 manga" && box.on && box.shown, show(box));
  const withManga = await shareCanvas(p);
  await p.$eval("#s-comics", i => i.click()); await shareReady(p);
  check("unticking it changes the image", (await shareCanvas(p)) !== withManga, "same image");
  check("and the dialog says what was left off", /^2 manga are left off this image\./.test(await shareStatus(p)), await shareStatus(p));
  const withoutManga = await shareCanvas(p);
  await closeShare(p);
  check("the page itself still counts every book", (await tiles(p))[0].v === "4", show((await tiles(p))[0]));
  await openMonthShare(p);
  box = await comicsBox(p);
  check("the choice resets to ticked when the dialog opens again", box && box.on, show(box));
  await closeShare(p);
  await month(p, "2025-apr");
  await openMonthShare(p);
  check("a month that is all manga has no checkbox (leaving them out would leave nothing)", !(await comicsBox(p)), show(await comicsBox(p)));
  await closeShare(p);
  await month(p, "2025-may");
  await openMonthShare(p);
  box = await comicsBox(p);
  check("a mix with no manga says “comics and graphic novels”", box && box.text === "Include 2 comics and graphic novels", show(box));
  await p.$eval("#s-comics", i => i.click()); await shareReady(p);
  check("and its note names them the same way", /^2 comics and graphic novels are left off/.test(await shareStatus(p)), await shareStatus(p));
  await closeShare(p);
  await month(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p);
  await p.$eval('input[name=smode][value=single]', i => i.click()); await shareReady(p);
  box = await comicsBox(p);
  check("the year's one image offers it too", box && box.text === "Include 9 manga and comics" && box.shown, show(box));
  await p.$eval('input[name=smode][value=wrapped]', i => i.click()); await shareReady(p);
  check("My Year in Books (a set of images) offers it too", (await comicsBox(p)).shown, show(await comicsBox(p)));
  await p.$eval("#s-comics", i => i.click()); await shareReady(p);
  check("and unticked, the set leaves them out and says so", /^9 manga and comics are left out of these images/.test(await shareStatus(p)), await shareStatus(p));
  await p.$eval("#s-comics", i => i.click()); await shareReady(p);
  await closeShare(p);
  await p.context().close();
  // the image with manga left off is the image of a log that never had them: its stats line counts only what's shown
  p = await open(csv([HEAD, ...ROWS.filter(r => !/^Moon Courier [12]$/.test(r[0]))]));
  await month(p, "2025-jan");
  await openMonthShare(p);
  check("with manga left off, the image is exactly that of the same month without them, stats line and all", (await shareCanvas(p)) === withoutManga, "the images differ");
  check("a month with no manga or comics has no checkbox", !(await comicsBox(p)), show(await comicsBox(p)));
  await p.context().close();
  p = await open(NO_FORM);
  await month(p, "2025-jan");
  await openMonthShare(p);
  check("a log without Form has no checkbox", !(await comicsBox(p)), show(await comicsBox(p)));
  await p.context().close();

  console.log("\nGenre shelves with Form values");
  const shelfPanel = p => p.$eval("#w-shelves", e => e.innerText);
  p = await open(MIXED);
  await p.evaluate(() => localStorage.setItem("wrapup:shelves:2025", JSON.stringify([{ id: "old1", values: [{ f: "genre", v: "Fiction" }], name: "" }])));
  await month(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p);
  check("a shelf saved before 1.2.0 still works", /Fiction\s*14 books/.test(await shelfPanel(p)), await shelfPanel(p));
  check("the editor's description mentions forms", /genres, sub-genres, or forms \(such as manga\)/.test(await shelfPanel(p)), await shelfPanel(p));
  await p.click("#w-add-shelf"); await p.waitForTimeout(150);
  const rows = await p.$$eval(".w-edit .w-pick-list > *", es => es.map(e => e.innerText.replace(/\s+/g, " ").trim()));
  const fi = rows.indexOf("Form");
  check("Form values are listed in a group headed “Form”, after the genres", fi > 0 && /· Genre/.test(rows[0]) && rows.slice(fi + 1).every(r => /· Form/.test(r)) && rows.slice(0, fi).every(r => !/· Form/.test(r)), show(rows));
  check("each Form value is labelled as a Form, with its count", rows.includes("Manga · Form 4") && rows.includes("Prose · Form 4"), show(rows));
  await p.$eval('.w-edit .w-pick-list input[value="form|Manga"]', i => i.click()); await p.waitForTimeout(150);
  await p.click("#w-ed-save"); await shareReady(p);
  check("a Form shelf matches the form whatever its capitals (“manga” too)", /Manga\s*5 books/.test(await shelfPanel(p)), await shelfPanel(p));
  const basis = await p.$eval("#w-basis", e => e.textContent);
  check("its image says how it was made: “Books whose Form is Manga”", /Books whose Form is Manga: 5 books in 2025\./.test(basis), basis.slice(0, 300));
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem("wrapup:shelves:2025")));
  check("the reader's categories aren't changed, and no shelf is made for them", saved.length === 2 && saved[0].id === "old1" && saved[1].values.length === 1 && saved[1].values[0].f === "form", show(saved));
  await p.context().close();
  p = await open(NO_FORM);
  await month(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p);
  await p.click("#w-add-shelf"); await p.waitForTimeout(150);
  const plain = await shelfPanel(p);
  check("a log without Form shows the shelf editor as before", /one or more genres or sub-genres:/.test(plain) && !/Form/.test(plain), plain);
  await p.context().close();

  console.log("\nBook cards: “Art by”");
  const artBook = (t, a, form, art) => [t, a, "Finished", "2025-06-01", "2025-06-02", "Fiction", 4, "", "", "", form, "Print", 200, art];
  const ART = csv([HEAD,
    artBook("Two Hands", "Sato, Ren", "Manga", "Kim, Jae"),
    artBook("One Hand", "Sato, Ren", "Manga", "Ren Sato"),
    artBook("Same Order", "Sato, Ren", "Manga", "SATO Ren"),
    artBook("Pair Work", "Lind, Mo; Roe, Sam", "Graphic novel", "Roe, Sam"),
    artBook("Pictures Too", "Hale, Ann", "Prose", "Bell, Ali"),
    artBook("Second Hands", "Sato, Ren", "Manga", "Jae Kim")]);
  const cardReady = async p => { await p.waitForTimeout(300); await p.waitForFunction(() => document.querySelector("#card-status").textContent !== "Making the card…", null, { timeout: 30000 }); await p.waitForTimeout(150); };
  const openBookCard = async (p, title) => {
    await p.evaluate(() => document.querySelector("#cardm:not([hidden]) [data-close]")?.click());
    await p.evaluate(() => document.querySelector("#bookm:not([hidden]) [data-close]")?.click());
    await p.waitForTimeout(200);
    await p.click(".finder-in"); await p.fill(".finder-in", ""); await p.keyboard.type(title); await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
    await p.click("#bookm-card"); await cardReady(p);
  };
  const artOpt = p => p.evaluate(() => { const i = document.querySelector("#c-inc-art"); return i ? { text: i.closest("label").textContent, on: i.checked } : null; });
  p = await open(ART);
  await openBookCard(p, "Two Hands");
  let a = await artOpt(p);
  check("a manga with a different artist offers “Art by: Jae Kim”, ticked", a && a.text === "Art by: Jae Kim" && a.on, show(a));
  const withArt = await p.$eval("#card-canvas", c => c.toDataURL());
  await p.$eval("#c-inc-art", i => i.click()); await cardReady(p);
  check("unticking it changes the card", (await p.$eval("#card-canvas", c => c.toDataURL())) !== withArt, "same card");
  await openBookCard(p, "Second Hands");
  a = await artOpt(p);
  check("the choice is remembered for the next card, like the other Include options", a && !a.on, show(a));
  await p.$eval("#c-inc-art", i => i.click()); await cardReady(p);
  await openBookCard(p, "One Hand");
  check("no “Art by” when the artist is the author (“Ren Sato” and “Sato, Ren”)", !(await artOpt(p)), show(await artOpt(p)));
  await openBookCard(p, "Same Order");
  check("names match in either order and any capitals (“SATO Ren”)", !(await artOpt(p)), show(await artOpt(p)));
  await openBookCard(p, "Pair Work");
  a = await artOpt(p);
  check("when one of two authors drew it, “Art by” names them", a && a.text === "Art by: Sam Roe", show(a));
  await openBookCard(p, "Pictures Too");
  check("a prose book with an illustrator has no “Art by” (manga and comics only)", !(await artOpt(p)), show(await artOpt(p)));
  await p.context().close();

  console.log("\nResolution: Standard and Double");
  const canvasSize = (p, sel) => p.$eval(sel, c => [c.width, c.height].join("×"));
  const resChoice = (p, name) => p.$eval(`input[name=${name}]:checked`, i => i.value);
  p = await open(MIXED);
  await month(p, "2025-jan");
  await openMonthShare(p);
  check("the month image starts at Standard, 1080 px wide", (await resChoice(p, "sres")) === "1" && (await canvasSize(p, "#share-canvas")) === "1080×1350", await canvasSize(p, "#share-canvas"));
  const standard = await shareCanvas(p);
  await p.$eval("input[name=sres][value='2']", i => i.click()); await shareReady(p);
  check("Double makes it 2160 × 2700", (await canvasSize(p, "#share-canvas")) === "2160×2700", await canvasSize(p, "#share-canvas"));
  check("and the note under it says so", /^2160 px wide/.test(await p.$eval("#share-note", e => e.textContent)), await p.$eval("#share-note", e => e.textContent));
  const half = await p.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(document.querySelector("#share-canvas"), 0, 0, 1080, 1350);
    return c.toDataURL("image/png");
  });
  const diff = await p.evaluate(async ([a, b]) => {
    const px = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const [d1, d2] = [await px(a), await px(b)]; let t = 0; for (let i = 0; i < d1.length; i++) t += Math.abs(d1[i] - d2[i]); return t / d1.length;
  }, [standard, half]);
  check("it's the same layout as Standard, just sharper (shrunk to 1080, it nearly matches)", diff < 4, diff.toFixed(2));
  await closeShare(p);
  await openMonthShare(p);
  check("the choice is remembered when the dialog opens again", (await resChoice(p, "sres")) === "2" && (await canvasSize(p, "#share-canvas")) === "2160×2700", await resChoice(p, "sres"));
  // the exact sizes in the guide, for every format at both resolutions
  const SIZES = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
  const sizeTable = async (fmt, res, canvas, ready) => {
    const got = [];
    for (const f of Object.keys(SIZES)) for (const r of ["1", "2"]) {
      await p.$eval(`input[name=${fmt}][value=${f}]`, i => i.click()); await ready(p);
      await p.$eval(`input[name=${res}][value='${r}']`, i => i.click()); await ready(p);
      got.push(`${f} ${r === "1" ? "Standard" : "Double"} ${await canvasSize(p, canvas)}`);
    }
    return got;
  };
  const wantSizes = Object.entries(SIZES).flatMap(([f, [w, h]]) => [`${f} Standard ${w}×${h}`, `${f} Double ${2 * w}×${2 * h}`]);
  let gotSizes = await sizeTable("sfmt", "sres", "#share-canvas", shareReady);
  check("the month image is the exact size for each format, at Standard and Double", show(gotSizes) === show(wantSizes), show(gotSizes));
  // the format and Paper or Ink are remembered too, like a book card's size and look
  await p.$eval("input[name=sfmt][value=square]", i => i.click()); await shareReady(p);
  await p.$eval("input[name=stheme][value=dark]", i => i.click()); await shareReady(p);
  await closeShare(p);
  await openMonthShare(p);
  check("the format and look are remembered when the dialog opens again", (await resChoice(p, "sfmt")) === "square" && (await resChoice(p, "stheme")) === "dark" && (await canvasSize(p, "#share-canvas")) === "2160×2160", `${await resChoice(p, "sfmt")}, ${await resChoice(p, "stheme")}, ${await canvasSize(p, "#share-canvas")}`);
  await p.$eval("input[name=stheme][value=light]", i => i.click()); await shareReady(p);
  await p.$eval("input[name=sfmt][value=portrait]", i => i.click()); await shareReady(p);
  await closeShare(p);
  await month(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p);
  await p.$eval('input[name=smode][value=wrapped]', i => i.click()); await shareReady(p);
  check("My Year in Books images are 2160 × 2700 at Double", (await canvasSize(p, "#share-canvas")) === "2160×2700", await canvasSize(p, "#share-canvas"));
  check("and its note gives that size", /^Each image is 2160 × 2700/.test(await p.$eval("#share-note", e => e.textContent)), await p.$eval("#share-note", e => e.textContent));
  await closeShare(p);
  await p.context().close();
  p = await open(ART);
  await p.evaluate(() => localStorage.setItem("wrapup:card-prefs", JSON.stringify({ hires: true })));
  await openBookCard(p, "Two Hands");
  check("book cards share the choice: Double, 2160 px wide", (await resChoice(p, "cres")) === "2" && (await canvasSize(p, "#card-canvas")) === "2160×2700", await canvasSize(p, "#card-canvas"));
  check("with the same note", /^2160 px wide/.test(await p.$eval("#c-res-note", e => e.hidden ? "" : e.textContent)), "");
  await p.$eval("input[name=cres][value='1']", i => i.click()); await cardReady(p);
  check("Standard there brings the card back to 1080", (await canvasSize(p, "#card-canvas")) === "1080×1350", await canvasSize(p, "#card-canvas"));
  check("and is saved for every kind of image", await p.evaluate(() => JSON.parse(localStorage.getItem("wrapup:card-prefs")).hires === false), "");
  await p.$eval("input[name=csize][value=square]", i => i.click()); await cardReady(p);
  check("changing the card size keeps the resolution choice", await p.evaluate(() => JSON.parse(localStorage.getItem("wrapup:card-prefs")).hires === false), "");
  gotSizes = await sizeTable("csize", "cres", "#card-canvas", cardReady);
  check("a book card is the exact size for each format, at Standard and Double", show(gotSizes) === show(wantSizes), show(gotSizes));
  await p.context().close();

  console.log("\nBigger covers in images");
  const COVERS = csv([[...HEAD, "Cover URL"],
    [...book("Small Amazon", "Hale, Ann", "2025-01-01", "2025-01-02", "", "", "", "Prose", "Print", 100), "https://m.media-amazon.com/images/I/81abc._SY160_.jpg"],
    [...book("Small Google", "Hale, Ann", "2025-01-03", "2025-01-04", "", "", "", "Prose", "Print", 100), "https://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=1"],
    [...book("Small WordPress", "Hale, Ann", "2025-01-07", "2025-01-08", "", "", "", "Prose", "Print", 100), "https://publisher.example/wp-content/uploads/2022/03/cover-300x450.jpg"],
    [...book("Full WordPress", "Hale, Ann", "2025-01-09", "2025-01-10", "", "", "", "Prose", "Print", 100), "https://publisher.example/wp-content/uploads/2022/03/huskywhitecatDN1_coverFRONT.jpg"],
    [...book("Plain Link", "Hale, Ann", "2025-01-05", "2025-01-06", "", "", "", "Prose", "Print", 100), "https://example.org/cover.jpg"]]);
  const asked = [];
  p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => { asked.push(r.request().url()); r.abort(); });
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(COVERS) });
  await p.waitForTimeout(700);
  await month(p, "2025-jan");
  await openMonthShare(p);
  const order = (a, b) => { const i = asked.indexOf(a), j = asked.indexOf(b); return i > -1 && j > i; };
  check("an Amazon cover is tried without its size code first, then as pasted",
    order("https://m.media-amazon.com/images/I/81abc.jpg?share=1", "https://m.media-amazon.com/images/I/81abc._SY160_.jpg?share=1"), show(asked.filter(u => /amazon/.test(u))));
  check("a Google Books cover is asked for at a larger size first",
    order("https://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=1&fife=w800-h1200&share=1", "https://books.google.com/books/content?id=abc&printsec=frontcover&img=1&zoom=1&share=1"), show(asked.filter(u => /google\.com\/books/.test(u))));
  check("a WordPress cover is tried without its size (-300x450) first",
    order("https://publisher.example/wp-content/uploads/2022/03/cover.jpg?share=1", "https://publisher.example/wp-content/uploads/2022/03/cover-300x450.jpg?share=1"), show(asked.filter(u => /cover/.test(u))));
  check("a WordPress original is tried only as pasted", asked.filter(u => /huskywhitecat/.test(u) && /share=1/.test(u)).length === 1, show(asked.filter(u => /husky/.test(u))));
  const weserv = u => "https://images.weserv.nl/?url=" + encodeURIComponent(u);
  check("other links are tried only as pasted", asked.filter(u => u.startsWith("https://example.org/") && /share=1/.test(u)).length === 1, show(asked.filter(u => /example/.test(u))));
  await closeShare(p);
  asked.length = 0;
  await p.evaluate(() => { localStorage.setItem("wrapup:settings", JSON.stringify({ ...JSON.parse(localStorage.getItem("wrapup:settings") || "{}"), exportProxy: true })); localStorage.setItem("wrapup:settings-seen", "1"); });
  await p.reload(); await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(COVERS) }); await p.waitForTimeout(700);
  await month(p, "2025-jan");
  await openMonthShare(p);
  check("with the share-image fallback on, it asks for the bigger copy first too",
    order(weserv("https://m.media-amazon.com/images/I/81abc.jpg"), weserv("https://m.media-amazon.com/images/I/81abc._SY160_.jpg")), show(asked.filter(u => /weserv/.test(u))));
  await p.context().close();

  console.log("\nBook cards: the top line");
  const yr = new Date().getFullYear();
  const st = (t, status, start, end, format) => [t, "Hale, Ann", status, start, end, "Fiction", "", "", "", "", "Prose", format, 300, ""];
  const STATUS = csv([HEAD,
    st("Reading Now", "Currently reading", `${yr}-11-24`, "", "Print"),
    st("Listening Now", "Reading", `${yr}-11-02`, "", "Audiobook"),
    st("On Hold", "Paused", `${yr}-10-05`, "", "Ebook"),
    st("Gave Up", "DNF", `${yr}-09-01`, `${yr}-09-20`, "Print"),
    st("Done Book", "Finished", `${yr}-08-01`, `${yr}-08-20`, "Print"),
    st("Long Haul", "Paused", `${yr - 1}-09-24`, "", "Audiobook"),
    st("No Start", "Reading", "", "", "Print")]);
  const topLine = p => p.$eval("#c-topline", i => i.placeholder);
  // books in progress are opened from the page's Currently reading list; others through the finder
  const openAnyCard = async (p, title) => {
    await p.evaluate(() => document.querySelector("#cardm:not([hidden]) [data-close]")?.click());
    await p.evaluate(() => document.querySelector("#bookm:not([hidden]) [data-close]")?.click());
    await p.waitForTimeout(200);
    const btn = await p.$(`button.book[aria-label^="${title} by"]`);
    if (!btn) return openBookCard(p, title);
    await btn.click(); await p.waitForTimeout(300);
    await p.click("#bookm-card"); await cardReady(p);
  };
  const drawn = p => p.evaluate(() => window.__texts.slice());
  const ctxP = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxP.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxP.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(STATUS) });
  await p.waitForTimeout(700);
  const cases = [
    ["Reading Now", "Currently reading · Started November 24"],
    ["Listening Now", "Currently listening · Started November 2"],
    ["On Hold", "Temporarily set aside · Started October 5"],
    ["Gave Up", `DNF · September ${yr}`],
    ["Done Book", `I read this in August ${yr}`],
    ["No Start", "Currently reading"]];
  for (const [title, want] of cases) {
    await openAnyCard(p, title);
    check(`“${title}” has the top line “${want}”`, (await topLine(p)) === want, await topLine(p));
  }
  await openAnyCard(p, "Reading Now");
  await p.evaluate(() => (window.__texts = []));
  await p.$eval("input[name=cstyle][value=small]", i => i.click()); await cardReady(p);
  check("with a Small top line, it's drawn in capitals (Cover feature)", (await drawn(p)).includes("CURRENTLY READING · STARTED NOVEMBER 24"), show((await drawn(p)).slice(0, 4)));
  await p.evaluate(() => (window.__texts = []));
  await p.$eval("input[name=clayout][value=standard]", i => i.click()); await cardReady(p);
  check("Standard shows it too", (await drawn(p)).includes("CURRENTLY READING · STARTED NOVEMBER 24"), show((await drawn(p)).slice(0, 4)));
  await p.fill("#c-topline", "Halfway through"); await p.waitForTimeout(400); await cardReady(p);
  check("a top line typed for the card replaces it", (await drawn(p)).includes("HALFWAY THROUGH"), show((await drawn(p)).slice(-6)));
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  await p.evaluate(() => (window.__texts = []));
  await p.fill("#c-topline", "Halfway through!"); await p.waitForTimeout(400); await cardReady(p);
  check("even with “When I read it” unticked", (await drawn(p)).includes("HALFWAY THROUGH!"), show((await drawn(p)).slice(0, 4)));
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  await openAnyCard(p, "On Hold");
  check("the typed line isn't carried to the next card", (await p.$eval("#c-topline", i => i.value)) === "", await p.$eval("#c-topline", i => i.value));
  await openAnyCard(p, "Long Haul");
  check("a start date in another year includes the year", (await topLine(p)) === `Temporarily set aside · Started September 24, ${yr - 1}`, await topLine(p));
  for (const lay of ["standard", "feature"]) {
    await p.$eval(`input[name=clayout][value=${lay}]`, i => i.click()); await cardReady(p);
    check(`and still fits (${lay}), so the card can be saved`, !(await p.$eval("#card-dl", b => b.disabled)), await p.$eval("#card-status", e => e.textContent));
  }
  await p.fill("#c-topline", "Finally picking this back up, slowly now"); await p.waitForTimeout(400); await cardReady(p);
  check("a 40-character line fits too", !(await p.$eval("#card-dl", b => b.disabled)), await p.$eval("#card-status", e => e.textContent));
  await ctxP.close();

  console.log("\nBook cards for books in progress: top lines, labels, and details");
  const H2 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Series", "Series #", "Form", "Format", "Narrator", "Publication year", "Original language", "Language read", "Freeform thoughts"];
  const r2 = (t, status, start, end, o = {}) => [t, "Hale, Ann", status, start, end, "Fiction", o.rating ?? "", o.series ?? "", o.n ?? "", o.form ?? "Prose", o.format ?? "Print", o.narr ?? "", o.pub ?? "", o.orig ?? "", o.read ?? "", o.thoughts ?? ""];
  const PROG = csv([H2,
    r2("Plain Start", "Reading", `${yr}-11-24`, ""),
    r2("Ear Series", "Reading", `${yr}-11-02`, "", { format: "Audiobook", series: "Cat Saga", n: 2, narr: "Ali Bell", pub: 2018, orig: "Chinese", read: "English", rating: 4 }),
    r2("Manga Three", "Reading", `${yr}-11-10`, "", { form: "Manga", series: "Moon Courier", n: 3, orig: "English", read: "english" }),
    r2("Has Thoughts", "Reading", `${yr}-11-12`, "", { thoughts: "Three chapters in and already invested." }),
    r2("Finished Words", "Finished", `${yr}-07-01`, `${yr}-07-05`, { rating: 5, thoughts: "Loved the ending." }),
    r2("Finished Dated", "Finished", `${yr}-08-01`, `${yr}-08-20`, { rating: 5 })]);
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx2.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    localStorage.setItem("wrapup:card-prefs", JSON.stringify({ inc: { rating: true } })); // a reader who shows ratings
  });
  p = await ctx2.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(PROG) });
  await p.waitForTimeout(700);
  const presets = p => p.$$eval("#c-open option", os => os.map(o => o.textContent));
  const pick = async (sel, v) => { await p.selectOption(sel, v); await cardReady(p); };
  const fresh = async () => { await p.evaluate(() => (window.__texts = [])); };
  const visible = sel => p.$eval(sel, e => !e.closest("[hidden]"));
  const disabled = sel => p.$eval(sel, e => e.disabled);

  await openAnyCard(p, "Plain Start");
  check("a book being read offers top-line choices, starting with the one from Status",
    show(await presets(p)) === show(["Currently reading (from Status)", "Just started", "My next read", "Reading update", "Picking this back up", "Finished → Starting"]), show(await presets(p)));
  await pick("#c-open", "start");
  check("“Just started” takes the start day", (await topLine(p)) === "Just started · November 24", await topLine(p));
  await pick("#c-open", "update");
  check("“Reading update” says when it started", (await topLine(p)) === "Reading update · Started November 24", await topLine(p));
  await pick("#c-open", "next");
  check("“My next read” has no start date, which would contradict it", (await topLine(p)) === "My next read" && (await disabled("#c-open-date")), await topLine(p));
  await pick("#c-open", "back");
  check("nor does “Picking this back up”", (await topLine(p)) === "Picking this back up", await topLine(p));
  await pick("#c-open", "auto");
  await p.$eval("#c-open-date", i => i.click()); await cardReady(p);
  check("“Show the date” off leaves just the status", (await topLine(p)) === "Currently reading", await topLine(p));
  await p.$eval("#c-open-date", i => i.click()); await cardReady(p);
  await pick("#c-open", "start");
  await p.fill("#c-topline", "Day one!");
  check("typing a top line makes the image unsaveable at once, until it's redrawn", await disabled("#card-dl"), "download still enabled");
  await p.waitForTimeout(400); await cardReady(p);
  check("and it's saveable again once redrawn", !(await disabled("#card-dl")), "still disabled");
  check("a typed line replaces the chosen one, as the Announcement's headline", (await p.evaluate(() => window.__texts)).includes("Day one!"), "");
  await p.fill("#c-topline", ""); await p.waitForTimeout(400); await cardReady(p);
  await fresh(); await p.$eval("input[name=csize][value=square]", i => i.click()); await cardReady(p);
  const drawnNow = await p.evaluate(() => window.__texts);
  check("clearing it brings back the chosen one", drawnNow.includes("Just started") && drawnNow.includes("November 24"), show(drawnNow.slice(0, 3)));
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  check("unticking “Reading status and date” greys out the choices", (await disabled("#c-open")) && (await disabled("#c-open-date")), "");
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  check("the Include option is named “Reading status and date”", /Reading status and date/.test(await p.$eval("#c-inc", e => e.textContent)), "");

  await openAnyCard(p, "Ear Series");
  check("an audiobook in a series gets listening wording and “Continuing the series”",
    show(await presets(p)) === show(["Currently listening (from Status)", "Just started", "My next listen", "Listening update", "Picking this back up", "Continuing the series", "Finished → Starting"]), show(await presets(p)));
  check("the choice starts over on the next card", (await p.$eval("#c-open", s => s.value)) === "auto" && (await p.$eval("#c-open-date", i => i.checked)), "");
  const incOn = k => p.$eval("#c-inc-" + k, i => i.checked).catch(() => null);
  check("rating starts off for a book being read, even for a reader who shows ratings", (await incOn("rating")) === false, String(await incOn("rating")));
  check("series, narrator, publication year, and original language are offered, all off",
    (await incOn("series")) === false && (await incOn("narrator")) === false && (await incOn("pubYear")) === false && (await incOn("origLang")) === false, "");
  for (const k of ["series", "narrator", "pubYear", "origLang", "rating"]) { await p.$eval("#c-inc-" + k, i => i.click()); await cardReady(p); }
  const tx = await p.evaluate(() => window.__texts.join(" | "));
  check("they show as “Cat Saga · #2”, “Narrated by Ali Bell”, “Published 2018”, “Originally written in Chinese”",
    /Cat Saga · #2/.test(tx) && /Narrated by Ali Bell/.test(tx) && /Published 2018/.test(tx) && /Originally written in Chinese/.test(tx), tx.slice(-300));
  check("ticking rating on a book being read isn't remembered", await p.evaluate(() => JSON.parse(localStorage.getItem("wrapup:card-prefs")).inc.rating === true), "");
  await openAnyCard(p, "Finished Dated");
  check("so a finished book still starts with rating on", (await incOn("rating")) === true, String(await incOn("rating")));
  check("a finished book's card has no top-line choices or date checkbox", !(await visible("#c-open")) && !(await visible("#c-open-date")), "");
  check("and its top line is unchanged", (await topLine(p)) === `I read this in August ${yr}`, await topLine(p));
  await openAnyCard(p, "Manga Three");
  check("a manga volume is “Vol. 3”", /Moon Courier · Vol\. 3/.test(await p.$eval("#c-inc", e => e.textContent)), await p.$eval("#c-inc", e => e.textContent));
  check("original language isn't offered when it's the language read in", !(await p.$("#c-inc-origLang")), "");

  await openAnyCard(p, "Plain Start");
  check("no label choice when the card has no words", !(await visible("#c-label")), "");
  await p.$eval("input[name=cwords][value=excerpt]", i => i.click()); await cardReady(p);
  await p.fill("#c-excerpt", "Anyone else reading this series?"); await p.waitForTimeout(500); await cardReady(p);
  check("with words, a label can be chosen, starting at No label", (await visible("#c-label")) && (await p.$eval("#c-label", s => s.value)) === "", "");
  await fresh(); await pick("#c-label", "Read with me");
  check("the label is drawn above the words", (await p.evaluate(() => window.__texts)).includes("READ WITH ME"), show(await p.evaluate(() => window.__texts)));
  await pick("#c-label", "own");
  await p.fill("#c-label-own", "Buddy read"); await p.waitForTimeout(400); await cardReady(p);
  check("“Your own…” takes a typed label", (await p.evaluate(() => window.__texts)).includes("BUDDY READ"), "");
  for (const lay of ["feature", "long", "standard"]) {
    await fresh(); await p.$eval(`input[name=clayout][value=${lay}]`, i => i.click()); await cardReady(p);
    check(`and shows in ${lay}, where the card can still be saved`, (await p.evaluate(() => window.__texts)).includes("BUDDY READ") && !(await disabled("#card-dl")), await p.$eval("#card-status", e => e.textContent));
  }
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  await fresh(); await p.$eval("input[name=clayout][value=standard]", i => i.click()); await cardReady(p);
  check("words about a book being read never get “My review” as a top line", !(await p.evaluate(() => window.__texts)).includes("MY REVIEW"), "");
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  await openAnyCard(p, "Has Thoughts");
  check("the label starts over on the next card", (await p.$eval("#c-label", s => s.value)) === "", "");
  await openAnyCard(p, "Finished Words");
  check("a finished book with words has no label choice", !(await visible("#c-label")), "");
  await fresh(); await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  check("and still gets “My review” when its date is off", (await p.evaluate(() => window.__texts)).includes("MY REVIEW"), show(await p.evaluate(() => window.__texts)));
  await p.$eval("#c-inc-date", i => i.click()); await cardReady(p);
  await ctx2.close();

  console.log("\nBook cards: Small or Headline top line");
  const H3 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Tags", "Freeform thoughts"];
  const ANN = csv([H3,
    ["Fresh Start", "Hale, Ann", "Reading", `${yr}-11-24`, "", "Fiction", "BL, slow-burn, romance", ""],
    ["Long Note", "Hale, Ann", "Reading", `${yr}-11-20`, "", "Fiction", "", Array(40).fill("I keep thinking about the way this book handles its quiet scenes.").join(" ")],
    ["Done Too", "Hale, Ann", "Finished", `${yr}-08-01`, `${yr}-08-20`, "Fiction", "", ""]]);
  const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx3.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctx3.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(ANN) });
  await p.waitForTimeout(700);
  const layoutNow = () => p.$eval("input[name=clayout]:checked", i => i.value);
  const styleNow = () => p.$eval("input[name=cstyle]:checked", i => i.value);
  const texts = () => p.evaluate(() => window.__texts.slice());
  const clear = () => p.evaluate(() => (window.__texts = []));
  const saveable = async () => !(await p.$eval("#card-dl", b => b.disabled));
  const status = () => p.$eval("#card-status", e => e.textContent);

  await openAnyCard(p, "Done Too");
  check("a finished book starts with a Small top line, as before", (await styleNow()) === "small" && (await texts()).includes(`I READ THIS IN AUGUST ${yr}`), await styleNow());
  check("there are three layouts", show(await p.$$eval("input[name=clayout]", is => is.map(i => i.value))) === show(["standard", "feature", "long"]), "");
  await clear(); await p.$eval("input[name=cstyle][value=headline]", i => i.click()); await cardReady(p);
  let tt = await texts();
  check("a finished book can have a Headline too", tt.includes(`I read this in August ${yr}`) && (await saveable()), show(tt.slice(0, 3)));
  await openAnyCard(p, "Fresh Start");
  check("a book being read starts with a Headline, in Cover feature when there are no words", (await styleNow()) === "headline" && (await layoutNow()) === "feature", (await styleNow()) + " / " + (await layoutNow()));
  await clear(); await p.selectOption("#c-open", "start"); await cardReady(p);
  tt = await texts();
  check("the headline and its date are drawn apart, not in capitals", tt.includes("Just started") && tt.includes("November 24") && !tt.some(t => /JUST STARTED/.test(t)), show(tt.slice(0, 4)));
  check("tags can be chosen in Cover feature now; matrix scores still can't", !(await p.$eval("#c-inc-tags", i => i.disabled)), "");
  await p.$eval("#c-inc-tags", i => i.click()); await cardReady(p);
  for (const sz of ["square", "story", "portrait"]) {
    await clear(); await p.$eval(`input[name=csize][value=${sz}]`, i => i.click()); await cardReady(p);
    tt = await texts();
    check(`a headline, a cover, and tags fit at ${sz}`, (await saveable()) && tt.includes("slow-burn"), await status());
  }
  await p.fill("#c-topline", "Finally picking this back up, slowly now"); await p.waitForTimeout(400); await cardReady(p);
  for (const sz of ["square", "story", "portrait"]) {
    await p.$eval(`input[name=csize][value=${sz}]`, i => i.click()); await cardReady(p);
    check(`a 40-character headline fits at ${sz}`, await saveable(), await status());
  }
  await p.fill("#c-topline", ""); await p.waitForTimeout(400); await cardReady(p);
  await p.$eval("input[name=cwords][value=excerpt]", i => i.click()); await cardReady(p);
  await p.fill("#c-excerpt", "Anyone else reading this series? I'd love company."); await p.waitForTimeout(500); await cardReady(p);
  await clear(); await p.selectOption("#c-label", "Read with me"); await cardReady(p);
  tt = await texts();
  check("with words it's Standard, with the headline, the label, and the words", (await layoutNow()) === "standard" && tt.includes("Just started") && tt.includes("READ WITH ME") && (await saveable()), show(tt));
  await p.$eval("input[name=csize][value=square]", i => i.click()); await cardReady(p);
  await p.fill("#c-excerpt", "I went into the first volume curious about the genre and came away genuinely invested in the characters, and now I can't stop."); await p.waitForTimeout(500); await cardReady(p);
  check("words that don't fit beside a headline in Square move to Long-form", (await layoutNow()) === "long" && (await saveable()), (await layoutNow()) + " / " + (await status()));
  await p.$eval("input[name=csize][value=portrait]", i => i.click()); await cardReady(p);
  await p.fill("#c-excerpt", "Anyone else reading this series? I'd love company."); await p.waitForTimeout(500); await cardReady(p);
  await clear(); await p.$eval("input[name=cstyle][value=small]", i => i.click()); await cardReady(p);
  check("a Small top line in Standard is the familiar capitals", (await texts()).some(t => /^JUST STARTED/.test(t)), show((await texts()).slice(0, 3)));
  await openAnyCard(p, "Done Too");
  check("the two choices are remembered apart: a finished book keeps Headline", (await styleNow()) === "headline", await styleNow());
  await openAnyCard(p, "Fresh Start");
  check("and a book being read keeps Small", (await styleNow()) === "small", await styleNow());
  await p.$eval("input[name=cstyle][value=headline]", i => i.click()); await cardReady(p);
  await clear(); await openAnyCard(p, "Long Note");
  tt = await texts();
  check("a long note moves to Long-form, with the headline on its first card", (await layoutNow()) === "long" && tt.includes("Currently reading") && (await saveable()), (await layoutNow()) + " / " + show(tt.slice(0, 3)));
  await ctx3.close();

  console.log("\nBook cards: an earlier book in the series");
  const H4 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Series", "Series #", "Tags"];
  const SER = csv([H4,
    ["Cat Saga 1", "Hale, Ann", "Finished", `${yr - 1}-03-01`, `${yr - 1}-03-10`, "Fiction", 4.5, "Cat Saga", 1, ""],
    ["Cat Saga 2", "Hale, Ann", "Finished", `${yr}-03-01`, `${yr}-03-10`, "Fiction", "", "Cat Saga", 2, ""],
    ["Cat Saga 2", "Hale, Ann", "Finished", `${yr}-05-01`, `${yr}-05-10`, "Fiction", "", "cat  saga", 2, ""],
    ["Cat Saga 3", "Hale, Ann", "Reading", `${yr}-11-20`, "", "Fiction", "", "Cat Saga", 3, "BL, slow-burn"],
    ["Cat Saga 4", "Hale, Ann", "Finished", `${yr}-06-01`, `${yr}-06-10`, "Fiction", "", "Cat Saga", 4, ""],
    ["Cat Saga Extra", "Hale, Ann", "Finished", `${yr}-07-01`, `${yr}-07-10`, "Fiction", "", "Cat Saga", "", ""],
    ["Cat Saga 1", "Roe, Sam", "Finished", `${yr}-02-01`, `${yr}-02-10`, "Fiction", 5, "Cat Saga", 1, ""],
    ["Cat Saga 0", "Hale, Ann", "DNF", `${yr}-01-01`, `${yr}-01-10`, "Fiction", "", "Cat Saga", 0, ""],
    ["Lone Book", "Hale, Ann", "Reading", `${yr}-11-21`, "", "Fiction", "", "", "", ""],
    ["Dog Saga Now", "Hale, Ann", "Reading", `${yr}-11-22`, "", "Fiction", "", "Dog Saga", "", ""],
    ["Dog Saga A", "Hale, Ann", "Finished", `${yr}-04-01`, `${yr}-04-10`, "Fiction", "", "Dog Saga", "", ""],
    ["Set Aside Book", "Hale, Ann", "Paused", `${yr}-10-01`, "", "Fiction", "", "", "", ""]]);
  const ctx4 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx4.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctx4.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(SER) });
  await p.waitForTimeout(700);
  const prevOpts = () => p.$$eval("#c-prev option", os => os.map(o => o.textContent));
  // the series group alone, when a book being read also has recently finished books to offer
  const seriesOpts = () => p.$$eval("#c-prev option", os => os.filter(o => !o.closest("optgroup") || o.closest("optgroup").label === "Earlier in the series").map(o => o.textContent));
  const shown = sel => p.$eval(sel, e => !e.closest("[hidden]") && !e.hidden);
  const t4 = () => p.evaluate(() => window.__texts.slice());
  const c4 = () => p.evaluate(() => (window.__texts = []));
  const ok4 = async () => !(await p.$eval("#card-dl", b => b.disabled));
  await openAnyCard(p, "Cat Saga 3");
  check("earlier finished books in the series, by any author, are offered, lower numbers first, then unnumbered",
    show(await seriesOpts()) === show(["Don’t show one", "#2 · Cat Saga 2 (the one before)", "#1 · Cat Saga 1", "#1 · Cat Saga 1 · Sam Roe", "Cat Saga Extra"]), show(await prevOpts()));
  check("(a later volume, a DNF, and a second reading of #2 aren't offered; another author's “Cat Saga 1” is a book of its own, named with its author)", (await seriesOpts()).length === 5, "");
  check("a book from last year counts, whatever year is showing", (await prevOpts()).some(o => /Cat Saga 1/.test(o)), "");
  check("nothing is shown until one is chosen", (await p.$eval("#c-prev", s => s.value)) === "" && !(await t4()).includes("Previously read"), "");
  check("it starts in Cover feature (no words), where it can be chosen", (await layoutNow()) === "feature" && !(await p.$eval("#c-prev", s => s.disabled)), "");
  await c4(); await p.selectOption("#c-prev", "0"); await cardReady(p);
  check("choosing #2 draws its cover beside this one, captioned “#2 · Previously read”", (await t4()).includes("#2 · Previously read") && (await ok4()), show(await t4()));
  check("#2 has no rating, so there's no rating to show", !(await shown("#c-prev-rating")), "");
  await c4(); await p.selectOption("#c-prev", "3"); await cardReady(p);
  check("a book without a Series # is captioned just “Previously read”", (await t4()).includes("Previously read") && !(await t4()).some(t => /· Previously read/.test(t)), show(await t4()));
  await c4(); await p.selectOption("#c-prev", "1"); await cardReady(p);
  check("#1 has a rating, offered but off", (await shown("#c-prev-rating")) && !(await p.$eval("#c-prev-rating", i => i.checked)) && !(await t4()).includes("4.5/5"), "");
  await c4(); await p.$eval("#c-prev-rating", i => i.click()); await cardReady(p);
  check("ticked, its rating shows under it", (await t4()).includes("4.5/5"), show(await t4()));
  await p.$eval("#c-inc-tags", i => i.click()); await cardReady(p);
  for (const sz of ["square", "story", "portrait"]) {
    for (const st of ["headline", "small"]) {
      await p.$eval(`input[name=cstyle][value=${st}]`, i => i.click());
      await p.$eval(`input[name=csize][value=${sz}]`, i => i.click()); await cardReady(p);
      check(`two covers, rating, and tags fit at ${sz} with a ${st} top line`, await ok4(), await status());
    }
  }
  await p.$eval("input[name=cwords][value=excerpt]", i => i.click()); await cardReady(p);
  await p.fill("#c-excerpt", "Back for more."); await p.waitForTimeout(500); await cardReady(p);
  await c4(); await p.$eval("input[name=clayout][value=standard]", i => i.click()); await cardReady(p);
  check("in Standard the choice is greyed out, says where it shows, and isn't drawn",
    (await p.$eval("#c-prev", s => s.disabled)) && /Cover feature/.test(await p.$eval("#c-prev-why", e => e.textContent)) && !(await t4()).includes("Previously read"), "");
  await openAnyCard(p, "Cat Saga 4");
  check("a finished book has no recently finished books to choose from", show(await prevOpts()) === show(["Don’t show one", "#3 · Cat Saga 3", "#2 · Cat Saga 2 (the one before)", "#1 · Cat Saga 1", "#1 · Cat Saga 1 · Sam Roe", "Cat Saga Extra"].filter(o => !/Cat Saga 3/.test(o))) && (await p.$eval("#c-prev-l", e => e.textContent)) === "Earlier book in the series", show(await prevOpts()));

  console.log("\nBook cards: a recently finished book beside a book being read");
  await openAnyCard(p, "Lone Book");
  check("a book being read, in no series, is offered the 10 most recent finishes, newest first, the newest marked",
    (await p.$eval("#c-prev-l", e => e.textContent)) === "Book beside this one" && show(await prevOpts()) === show(["Don’t show one", "Cat Saga Extra · Ann Hale · July 10 (latest)", "Cat Saga 4 · Ann Hale · June 10", "Cat Saga 2 · Ann Hale · May 10", "Dog Saga A · Ann Hale · April 10", "Cat Saga 1 · Sam Roe · February 10", `Cat Saga 1 · Ann Hale · March 10, ${yr - 1}`]), show(await prevOpts()));
  check("(a book read twice is offered once, at its latest reading; a DNF and books being read aren't offered)", (await prevOpts()).filter(o => /^Cat Saga 2/.test(o)).length === 1 && !(await prevOpts()).some(o => /Cat Saga 0|Cat Saga 3|Dog Saga Now/.test(o)), "");
  await p.$eval("input[name=clayout][value=feature]", i => i.click()); await cardReady(p);
  await c4(); await p.selectOption("#c-prev", "0"); await cardReady(p);
  check("chosen, it's drawn beside this one, captioned with when it was finished", (await t4()).includes("Finished July 10") && (await ok4()) && !(await t4()).includes("Previously read"), show(await t4()));
  const openNow = () => p.$eval("#c-open", s => s.value);
  check("and the top line becomes “Finished → Starting”, with no date", (await openNow()) === "pair" && (await t4()).some(t => t.toLowerCase() === "finished → starting"), show(await t4()));
  await c4(); await p.selectOption("#c-prev", ""); await cardReady(p);
  check("with no book beside it, the top line from Status comes back", (await openNow()) === "auto" && (await t4()).some(t => /^currently reading/i.test(t)), show(await t4()));
  await p.selectOption("#c-open", "next"); await cardReady(p);
  await c4(); await p.selectOption("#c-prev", "0"); await cardReady(p);
  check("a top line I chose myself stays", (await openNow()) === "next" && (await t4()).some(t => t.toLowerCase() === "my next read"), show(await t4()));
  await openAnyCard(p, "Set Aside Book");
  await p.$eval("input[name=clayout][value=feature]", i => i.click()); await cardReady(p);
  await c4(); await p.selectOption("#c-prev", "0"); await cardReady(p);
  check("a paused book keeps its own top line, with “Finished → Starting” there to choose", (await openNow()) === "auto" && (await t4()).some(t => /^temporarily set aside/i.test(t)) && (await p.$$eval("#c-open option", os => os.some(o => o.textContent === "Finished → Starting"))), show(await t4()));
  await openAnyCard(p, "Cat Saga 3");
  const groups = await p.$$eval("#c-prev optgroup", gs => gs.map(g => `${g.label}: ${g.children.length}`));
  check("a book being read in a series gets both, in two groups", show(groups) === show(["Earlier in the series: 4", "Recently finished: 6"]) && (await p.$eval("#c-prev-l", e => e.textContent)) === "Book beside this one", show(groups));
  const fourAt = await p.$$eval("#c-prev option", os => os.filter(o => /Cat Saga 4/.test(o.textContent)).map(o => o.value));
  await p.$eval("input[name=clayout][value=feature]", i => i.click()); await cardReady(p);
  await c4(); await p.selectOption("#c-prev", fourAt[0]); await cardReady(p);
  check("a finished later volume is only a recent finish, captioned that way", fourAt.length === 1 && (await t4()).includes("Finished June 10") && (await p.$eval("#c-open", s => s.value)) === "pair", show(await t4()));
  const twoAt = await p.$$eval("#c-prev option", os => os.filter(o => /Cat Saga 2/.test(o.textContent)).map(o => o.value));
  await c4(); await p.selectOption("#c-prev", twoAt[1]); await cardReady(p);
  check("an earlier volume in both groups takes its caption from the group it's chosen from", twoAt.length === 2 && (await t4()).includes("Finished May 10") && !(await t4()).includes("#2 · Previously read"), show(await t4()));
  await c4(); await p.selectOption("#c-prev", twoAt[0]); await cardReady(p);
  check("chosen as an earlier book in the series, it's “Previously read”, under the top line from Status", (await t4()).includes("#2 · Previously read") && (await p.$eval("#c-open", s => s.value)) === "auto", show(await t4()));
  await p.selectOption("#c-prev", twoAt[1]); await cardReady(p);
  const fix = await p.evaluate(() => { const b = [...document.querySelectorAll("#card-own-two button")].map(x => x.textContent); return b; });
  check("and the cover link names it “the other book”", fix.includes("the other book’s cover"), show(fix));
  await openAnyCard(p, "Cat Saga 3");
  check("the choice starts over on the next card", (await p.$eval("#c-prev", s => s.value)) === "", "");
  await openAnyCard(p, "Dog Saga Now");
  check("without Series numbers, earlier books are offered with none called “the one before”",
    show(await seriesOpts()) === show(["Don’t show one", "Dog Saga A"]), show(await prevOpts()));
  await ctx4.close();

  console.log("\nOne series, however it's written and whoever wrote it");
  {
    const ONE = csv([HEAD,
      book("Expanse One", "Corey, James", "2025-01-01", "2025-01-10", "The Expanse", 1, "", "Prose", "Print", 500),
      book("Expanse Two", "Corey, James", "2025-02-01", "2025-02-10", "the  expanse", 2, "", "Prose", "Print", 500),
      book("Expanse Three", "Corey, James", "2025-03-01", "2025-03-10", "The Expanse", 3, "", "Prose", "Print", 500),
      book("Élan One", "Dor, Kit", "2025-01-11", "2025-01-12", "Élan", 1, "", "Prose", "Print", 200),
      book("Elan Two", "Dor, Kit", "2025-01-13", "2025-01-14", "Elan", 2, "", "Prose", "Print", 200),
      book("Rift A", "Lee, Ana", "2025-04-01", "2025-04-02", "Riftverse", 1, "", "Comics", "Print", 100),
      book("Rift B", "Mora, Tom", "2025-04-03", "2025-04-04", "Riftverse", 2, "", "Comics", "Print", 100),
      book("Gathered 1", "Ash, Io", "2025-05-01", "2025-05-02", "Gathered", 1, "", "Prose", "Print", 150),
      book("Gathered 2", "Birch, Al", "2025-05-03", "2025-05-04", "Gathered", 2, "", "Prose", "Print", 150),
      book("Gathered 3", "Cole, Ed", "2025-05-05", "2025-05-06", "Gathered", 3, "", "Prose", "Print", 150)]);
    p = await open(ONE);
    const rows = await p.$$eval("#main ul.list li", ls => ls.map(l => l.innerText.replace(/\s+/g, " ")));
    check("a series written two ways is one row, named the way most of its books write it",
      rows.some(r => /^The Expanse · James Corey books 1–3 /.test(r)) && !rows.some(r => /^the expanse/.test(r)), show(rows));
    check("accents don't split a series", rows.filter(r => /^[EÉ]lan · Kit Dor books 1–2 /.test(r)).length === 1, show(rows));
    check("a series by two authors names both", rows.some(r => /^Riftverse · Ana Lee and Tom Mora vols\. 1–2 /.test(r)), show(rows));
    check("a series by more than two authors counts them", rows.some(r => /^Gathered · 3 authors books 1–3 /.test(r)), show(rows));
    await p.evaluate(() => [...document.querySelectorAll("#main ul.list li button")].find(b => b.textContent === "The Expanse").click());
    await p.waitForTimeout(400);
    check("its filter shows every book in it, however the Series is written", /The Expanse/.test(await filterNote(p)) && (await tiles(p))[0].v === "3", (await filterNote(p)) + show((await tiles(p))[0]));
    await p.context().close();

    const TIE = csv([HEAD,
      book("Twin Two", "Hale, Ann", "2025-01-01", "2025-01-10", "Twin Saga", 2, "", "Prose", "Print", 300),
      book("Twin Two Retold", "Roe, Sam", "2025-02-01", "2025-02-10", "Twin Saga", 2, "", "Prose", "Print", 300),
      book("Twin Three", "Hale, Ann", "2025-03-01", "2025-03-10", "Twin Saga", 3, "", "Prose", "Print", 300)]);
    p = await open(TIE);
    await openAnyCard(p, "Twin Three");
    const tieOpts = await p.$$eval("#c-prev option", os => os.map(o => o.textContent));
    check("when two books share the nearest lower number, both are offered and neither is called “the one before”",
      show(tieOpts) === show(["Don’t show one", "#2 · Twin Two", "#2 · Twin Two Retold · Sam Roe"]), show(tieOpts));
    await p.context().close();
  }

  console.log("\nBook cards that can't be saved: what's wrong, and changes that fix it");
  const H6 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Sub-genre(s)", "Rating", "Series", "Series #", "Tags", "Freeform thoughts"];
  const LONGISH = "The second volume slows down to let the relationships breathe, and the system mechanics finally start to make sense. I liked it more than the first, though the middle third drags a little and a few side characters blur together.";
  const FIX = csv([H6,
    ["Bird Saga 1", "Hale, Ann", "Finished", `${yr}-09-01`, `${yr}-09-10`, "Fiction", "Fantasy", 4, "Bird Saga", 1, "", ""],
    ["Bird Saga 2", "Hale, Ann", "Finished", `${yr}-11-01`, `${yr}-11-10`, "Fiction", "Fantasy", 3, "Bird Saga", 2, "found family, slow-burn, banter, magic school, quiet", LONGISH]]);
  const ctx6 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx6.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctx6.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FIX) });
  await p.waitForTimeout(700);
  const fixShown = () => p.$eval("#card-fix", e => !e.hidden);
  const fixMsg = () => p.$eval("#card-fix-msg", e => e.textContent);
  const fixBtns = () => p.$$eval("#card-fix-btns button", bs => bs.map(b => b.textContent));
  const ok6 = async () => !(await p.$eval("#card-dl", b => b.disabled));
  const c6 = () => p.evaluate(() => (window.__texts = []));
  const t6 = () => p.evaluate(() => window.__texts.slice());
  const onePx = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAABQAAAAeCAIAAACjcKk8AAAALElEQVR4XmOsCFjAQC5gIlcjCIxqJhGMBhiJYDTASASjAUYiGA0wEsEQDTAA6KgBpC24U1wAAAAASUVORK5CYII=", "base64");
  await openAnyCard(p, "Bird Saga 2");
  check("a card that fits shows no problem box", !(await fixShown()) && (await ok6()), "");
  check("one device-image link while there's one cover", await p.$eval("#card-own-one", e => !e.hidden) && await p.$eval("#card-own-two", e => e.hidden), "");
  await c6(); await p.$eval("input[name=clayout][value=feature]", i => i.click()); await cardReady(p);
  await p.selectOption("#c-prev", "0"); await cardReady(p);
  check("Cover feature, the earlier book, and these words can't be saved, and the box above the buttons says why",
    (await fixShown()) && !(await ok6()) && /can’t be saved yet/.test(await fixMsg()) && /too long for Cover feature/.test(await fixMsg()), await fixMsg());
  check("the preview outlines where the words would go", (await t6()).includes("Your text doesn’t fit here (40 words)"), show((await t6()).filter(t => /doesn’t fit/.test(t))));
  const offered = await fixBtns();
  check("it offers up to three changes", offered.length >= 1 && offered.length <= 3, show(offered));
  check("starting with Switch to Standard", offered[0] === "Switch to Standard", show(offered));
  for (const label of offered) {
    await p.$eval("input[name=clayout][value=feature]", i => i.click()); await cardReady(p);
    if ((await p.$eval("#c-prev", s => s.value)) === "") { await p.selectOption("#c-prev", "0"); await cardReady(p); }
    if ((await p.$eval("input[name=csize]:checked", i => i.value)) !== "portrait") { await p.$eval("input[name=csize][value=portrait]", i => i.click()); await cardReady(p); }
    if ((await p.$eval("input[name=cwords]:checked", i => i.value)) !== "full") { await p.$eval("input[name=cwords][value=full]", i => i.click()); await cardReady(p); }
    const all = await p.$$("#card-fix-btns button");
    let hit = null;
    for (const b of all) if ((await b.textContent()) === label) hit = b;
    if (!hit) { check(`“${label}” is offered again in the same state`, false, show(await fixBtns())); continue; }
    await hit.click(); await p.waitForTimeout(300); await cardReady(p);
    check(`“${label}” fixes it: the card can be saved and the box goes away`, (await ok6()) && !(await fixShown()), await fixMsg());
  }
  await p.$eval("input[name=csize][value=portrait]", i => i.click()); await cardReady(p);
  await p.$eval("input[name=cwords][value=full]", i => i.click()); await cardReady(p);
  await p.$eval("input[name=clayout][value=feature]", i => i.click()); await cardReady(p);
  if ((await p.$eval("#c-prev", s => s.value)) === "") { await p.selectOption("#c-prev", "0"); await cardReady(p); }
  await p.click("#card-fix-editbtn"); await cardReady(p);
  check("“Or edit the text for this card” opens the editor", (await p.$eval("input[name=cwords]:checked", i => i.value)) === "excerpt" && (await p.evaluate(() => document.activeElement.id)) === "c-excerpt", "");
  await p.$eval("input[name=cwords][value=none]", i => i.click()); await cardReady(p);
  check("with Text to share set to None, Present as is hidden", await p.$eval("#c-kind-f", e => e.hidden), "");
  check("with two covers, the device-image link names both", await p.$eval("#card-own-two", e => !e.hidden) && await p.$eval("#card-own-one", e => e.hidden), "");
  await p.setInputFiles("#card-prev-file", { name: "v1.png", mimeType: "image/png", buffer: onePx }); await p.waitForTimeout(400); await cardReady(p);
  check("an image from this device can be used for the earlier book's cover", /earlier book’s cover, for this card only/.test(await status()), await status());
  await p.setInputFiles("#card-file", { name: "v2.png", mimeType: "image/png", buffer: onePx }); await p.waitForTimeout(400); await cardReady(p);
  check("and for this book's, each said plainly", /this book’s cover, for this card only/.test(await status()) && /earlier book’s cover/.test(await status()), await status());
  await p.$eval("input[name=csize][value=square]", i => i.click()); await cardReady(p);
  await p.$eval("#c-inc-tags", i => i.click()); await cardReady(p);
  for (const k of ["sub", "genre", "series"]) { const el = await p.$("#c-inc-" + k); if (el && !(await el.isChecked())) { await el.click(); await cardReady(p); } }
  await p.$eval("#c-prev-rating", i => { if (!i.checked) i.click(); }); await cardReady(p);
  await p.$eval("input[name=cstyle][value=headline]", i => i.click()); await cardReady(p);
  await p.fill("#c-topline", "Finally finished this one, after a while"); await p.waitForTimeout(400); await cardReady(p);
  for (const k of ["length", "isNew", "reread", "pubYear"]) { const el = await p.$("#c-inc-" + k); if (el && !(await el.isChecked()) && !(await el.isDisabled())) { await el.click(); await cardReady(p); } }
  await ctx6.close();
  const ctx7 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx7.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctx7.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  const CROWD = csv([H6,
    ["Crowd 1", "Hale, Ann", "Finished", `${yr}-09-01`, `${yr}-09-10`, "Fiction", "Fantasy", 4, "Crowd", 1, "", ""],
    ["Crowd 2: The Extraordinarily Long Subtitle of an Overstuffed Middle Volume", "Hale, Ann", "Finished", `${yr}-11-01`, `${yr}-11-10`, "Fiction", "Fantasy, Romance, Mystery", 3, "Crowd", 2, "found family, slow-burn, banter, magic school, quiet, cozy, villains", "Short and sweet, with a twist I didn't see coming at all."]]);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(CROWD) });
  await p.waitForTimeout(700);
  await openAnyCard(p, "Crowd 2");
  for (const sel of ["input[name=clayout][value=feature]", "input[name=csize][value=square]", "input[name=cstyle][value=headline]"]) { await p.$eval(sel, i => i.click()); await cardReady(p); }
  await p.selectOption("#c-prev", "0"); await cardReady(p);
  for (const k of ["tags", "sub", "genre", "series"]) { const el = await p.$("#c-inc-" + k); if (el && !(await el.isChecked()) && !(await el.isDisabled())) { await el.click(); await cardReady(p); } }
  await c6(); await p.$eval("input[name=clook][value=dark]", i => i.click()); await cardReady(p);
  check("when the cover runs out of room, the box says so and the preview marks the cover",
    !(await ok6()) && /isn’t room for the cover/.test(await fixMsg()) && (await t6()).includes("Not enough room for the cover"), await fixMsg());
  const offered2 = await fixBtns();
  check("and offers changes", offered2.length > 0, await fixMsg());
  const first2 = (await p.$$("#card-fix-btns button"))[0];
  await first2.click(); await p.waitForTimeout(300); await cardReady(p);
  check(`“${offered2[0]}” fixes it`, (await ok6()) && !(await fixShown()), await fixMsg());
  await ctx7.close();

  console.log("\nBook cards: progress typed for one card");
  const H5 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Format", "Freeform thoughts"];
  const PRG = csv([H5,
    ["Halfway Book", "Hale, Ann", "Reading", `${yr}-11-20`, "", "Fiction", "Audiobook", ""],
    ["Second Book", "Hale, Ann", "Paused", `${yr}-10-20`, "", "Fiction", "Print", ""],
    ["Finished One", "Hale, Ann", "Finished", `${yr}-08-01`, `${yr}-08-20`, "Fiction", "Print", ""]]);
  const ctx5 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx5.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctx5.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(PRG) });
  await p.waitForTimeout(700);
  const t5 = () => p.evaluate(() => window.__texts.slice());
  const c5 = () => p.evaluate(() => (window.__texts = []));
  const ok5 = async () => !(await p.$eval("#card-dl", b => b.disabled));
  const setPct = async v => { await c5(); await p.fill("#c-progress", v); await p.waitForTimeout(400); await cardReady(p); };
  const hint5 = () => p.$eval("#c-progress-why", e => e.textContent);
  await openAnyCard(p, "Finished One");
  check("a finished book has no progress box", !(await p.$eval("#c-progress", e => !e.closest("[hidden]"))), "");
  await openAnyCard(p, "Halfway Book");
  check("a book being read has one, empty, and nothing is drawn", (await p.$eval("#c-progress", e => !e.closest("[hidden]") && e.value === "")) && !(await t5()).some(t => /% through/.test(t)), "");
  await c5(); await p.fill("#c-progress", "42");
  check("typing in it makes the image unsaveable until it's redrawn", !(await ok5()), "");
  await p.waitForTimeout(400); await cardReady(p);
  check("42 is drawn as “42% through” (Cover feature)", (await t5()).includes("42% through") && (await ok5()), show(await t5()));
  await setPct("0");
  check("0 takes the bar off, as an empty box does, and the box says so", !(await t5()).some(t => /% through/.test(t)) && /0 leaves progress off/.test(await hint5()), show(await t5()));
  await setPct("1");
  check("1 is drawn as “1% through”", (await t5()).includes("1% through"), show(await t5()));
  await setPct("100");
  check("100 is drawn, and the top line still comes from Status", (await t5()).includes("100% through") && (await topLine(p)) === "Currently listening · Started November 20", await topLine(p));
  for (const bad of ["150", "4.5", "-3"]) {
    await setPct(bad);
    check(`“${bad}” isn't drawn, and the box says why`, !(await t5()).some(t => /% through/.test(t)) && /whole number from 1 to 100/.test(await hint5()), show(await t5()));
  }
  await setPct("");
  check("emptying the box leaves progress off, with no hint", !(await t5()).some(t => /% through/.test(t)) && (await hint5()) === "", "");
  await setPct("65");
  await p.$eval("input[name=cwords][value=excerpt]", i => i.click()); await cardReady(p);
  await c5(); await p.fill("#c-excerpt", "Slow middle, strong finish so far."); await p.waitForTimeout(400); await cardReady(p);
  check("it's drawn in Standard, beside the cover", (await layoutNow()) === "standard" && (await t5()).includes("65% through") && (await ok5()), await status());
  for (const lay of ["long", "feature"]) {
    await c5(); await p.$eval(`input[name=clayout][value=${lay}]`, i => i.click()); await cardReady(p);
    check(`and in ${lay}`, (await t5()).includes("65% through") && (await ok5()), await status());
  }
  await p.$eval("input[name=clayout][value=standard]", i => i.click()); await cardReady(p);
  for (const sz of ["square", "story", "portrait"]) {
    await p.$eval(`input[name=csize][value=${sz}]`, i => i.click()); await cardReady(p);
    check(`Standard with progress fits at ${sz}`, await ok5(), await status());
  }
  await openAnyCard(p, "Second Book");
  check("progress starts empty on the next card", (await p.$eval("#c-progress", e => e.value)) === "", "");
  await ctx5.close();
  console.log("\nBook cards: the earlier book's cover when its host blocks it");
  const H8 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Series", "Series #", "Cover URL"];
  const BLK = csv([H8,
    ["Moth Saga 1", "Hale, Ann", "Finished", `${yr}-09-01`, `${yr}-09-10`, "Fiction", 4, "Moth Saga", 1, "https://nocors.example/moth1.png"],
    ["Moth Saga 2", "Hale, Ann", "Reading", `${yr}-11-20`, "", "Fiction", "", "Moth Saga", 2, "https://okcors.example/moth2.png"]]);
  const pngBody = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAMgAAAEsCAIAAAAJmGvpAAADD0lEQVR4Xu3SQRHAIADAsDFdKEEdUjk80F8ioK+OufYHr/2vg3AZi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIGIuEsUgYi4SxSBiLhLFIHFUTA46eieZfAAAAAElFTkSuQmCC", "base64");
  const asked8 = [];
  p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => {
    const u = r.request().url();
    asked8.push(u);
    if (/^https:\/\/images\.weserv\.nl\//.test(u)) return r.fulfill({ status: 200, contentType: "image/png", headers: { "access-control-allow-origin": "*" }, body: pngBody });
    if (/okcors\.example/.test(u)) return r.fulfill({ status: 200, contentType: "image/png", headers: { "access-control-allow-origin": "*" }, body: pngBody });
    // shows on the page, but its host won't let it into an image (as with a host that sends no CORS header)
    if (/nocors\.example/.test(u)) return /share=1/.test(u) ? r.abort() : r.fulfill({ status: 200, contentType: "image/png", body: pngBody });
    return r.abort();
  });
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(BLK) });
  await p.waitForTimeout(700);
  await openAnyCard(p, "Moth Saga 2");
  const notice8 = () => p.$eval("#card-prev-blocked", e => !e.hidden);
  check("no notice until the earlier book is chosen", !(await notice8()), "");
  await p.selectOption("#c-prev", "0"); await cardReady(p);
  check("when its host won't let the earlier book's cover in, the card says so", (await notice8()) && /earlier book’s cover can’t be included/.test(await p.$eval("#card-prev-blocked", e => e.textContent)), "");
  check("with the share-image fallback off, the proxy is offered for it", await p.$eval("#card-prev-proxy", e => !e.hidden), "");
  check("the card can still be saved, with a title card for the earlier book", !(await p.$eval("#card-dl", b => b.disabled)), "");
  check("this book's own notice stays hidden (its cover came through)", await p.$eval("#card-blocked", e => e.hidden), "");
  await p.click("#card-prev-proxy"); await p.waitForTimeout(500); await cardReady(p);
  check("the proxy fetches only the earlier book's cover", asked8.some(u => u.startsWith("https://images.weserv.nl/") && /moth1/.test(decodeURIComponent(u))) && !asked8.some(u => u.startsWith("https://images.weserv.nl/") && /moth2/.test(decodeURIComponent(u))), show(asked8.filter(u => /weserv/.test(u))));
  check("then the notice goes and the status says how the cover was fetched", !(await notice8()) && /earlier book’s cover through images\.weserv\.nl/.test(await p.$eval("#card-status", e => e.textContent)), await p.$eval("#card-status", e => e.textContent));
  await p.context().close();

  console.log("\nMy Year in Books follows the page's filter");
  const H9 = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Recommended by"];
  const FY = csv([H9,
    ["Fen One", "Hale, Ann", "Finished", `${yr}-01-01`, `${yr}-01-05`, "Fantasy", 4, ""],
    ["Fen Two", "Hale, Ann", "Finished", `${yr}-02-01`, `${yr}-02-05`, "Fantasy", 5, "Josh"],
    ["Fen Three", "Hale, Ann", "Finished", `${yr}-03-01`, `${yr}-03-05`, "Fantasy", 3, ""],
    ["Dread One", "Roe, Sam", "Finished", `${yr}-04-01`, `${yr}-04-05`, "Horror", 4, ""]]);
  const ctx9 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx9.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctx9.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FY) });
  await p.waitForTimeout(700);
  const t9 = () => p.evaluate(() => window.__texts.slice());
  const c9 = () => p.evaluate(() => (window.__texts = []));
  await c9(); await p.click("#wrap-open"); await shareReady(p);
  check("without a filter, the year's set is about all 4 books", (await t9()).some(t => /^I('ve)? finished 4 books( so far)?$/.test(t)) && (await t9()).includes("MY YEAR IN BOOKS"), show((await t9()).slice(0, 4)));
  await closeShare(p);
  await p.evaluate(() => [...document.querySelectorAll("svg .hit.click")].find(h => /Filter: Fantasy/.test(h.getAttribute("aria-label") || "")).dispatchEvent(new MouseEvent("click", { bubbles: true })));
  await p.waitForTimeout(400);
  await c9(); await p.click("#wrap-open"); await shareReady(p);
  let tt9 = await t9();
  check("filtered to Fantasy, it's about those 3 books, and the images say which books", tt9.some(t => /^I('ve)? finished 3 books( so far)?$/.test(t)) && tt9.some(t => /^MY YEAR IN BOOKS · .*FANTASY/.test(t)), show(tt9.slice(0, 4)));
  await closeShare(p);
  await clearFilter(p);
  await p.waitForTimeout(300);
  await p.click(".finder-in"); await p.keyboard.type("Fen Two"); await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  await p.click('#bookm [data-f="rec"]'); await p.waitForTimeout(400);
  await c9(); await p.click("#wrap-open"); await shareReady(p);
  tt9 = await t9();
  check("filtered by who recommended them, the images say “Selected books,” not the name", tt9.some(t => /^I('ve)? finished 1 book( so far)?$/.test(t)) && tt9.some(t => /^MY YEAR IN BOOKS · SELECTED BOOKS$/.test(t)) && !tt9.some(t => /JOSH/i.test(t)), show(tt9.slice(0, 4)));
  check("and the status explains why", /isn't named on the images, because it may name a person/.test(await shareStatus(p)), await shareStatus(p));
  await c9(); await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
  tt9 = await t9();
  check("the one image's figures line doesn't name them either", tt9.some(t => /^1 book\b/.test(t)) && !tt9.some(t => /JOSH/i.test(t)), show(tt9.filter(t => /book/.test(t))));
  await p.$eval("input[name=smode][value=wrapped]", i => i.click()); await shareReady(p);
  await c9(); await p.$eval("#s-filter", i => i.click()); await shareReady(p);
  check("ticking Show … on the images names it", (await t9()).some(t => /^MY YEAR IN BOOKS · .*JOSH/.test(t)), show((await t9()).slice(0, 4)));
  await ctx9.close();

  console.log("\nMy Month in Books: a set of images for a month");
  const radioVal = (p, n) => p.$eval(`input[name=${n}]:checked`, i => i.value);
  const HM = ["Title", "Author", "Status", "Genre", "Rating", "Format", "Page count", "Audio length", "Listening speed", "Start date", "End date", "Tags", "New-to-me author?"];
  const FM = csv([HM,
    ["Winter Road", "Hale, Ann", "Finished", "Fantasy", 4.5, "Print", 300, "", "", "2025-10-20", "2025-11-03", "found family, winter", "Yes"],
    ["Moon Courier", "Sato, Ren", "Finished", "Science fiction", 4, "Audiobook", "", 12, 1.5, "2025-11-02", "2025-11-09", "found family, space", ""],
    ["Quiet Field", "Okoro, Bea", "Finished", "Literary", 3.5, "Ebook", 250, "", "", "2025-11-05", "2025-11-15", "grief, winter", "Yes"],
    ["Paper Harbor", "Lind, Mo", "Finished", "Fantasy", 5, "Print", 410, "", "", "2025-11-10", "2025-11-20", "found family", ""],
    ["Ink Days", "Roe, Sam", "Finished", "Literary", "", "Print", 180, "", "", "2025-11-21", "2025-11-25", "grief", ""],
    ["Still Going", "Roe, Sam", "Reading", "Literary", "", "Print", 180, "", "", "2025-11-21", "", "", ""],
    ["Set Down", "Roe, Sam", "DNF", "Literary", "", "Print", 180, "", "", "2025-11-21", "2025-11-22", "", ""],
    ["Lone Book", "Hale, Ann", "Finished", "Fantasy", 4, "Print", 200, "", "", "2025-10-01", "2025-10-09", "", ""],
    ["Short Listen", "Hale, Ann", "Finished", "Fantasy", 4, "Audiobook", "", 0.5, "", "2025-09-01", "2025-09-02", "", ""],
    ["Short Read", "Hale, Ann", "Finished", "Fantasy", 4, "Print", 90, "", "", "2025-09-03", "2025-09-04", "", ""]]);
  const ctxM = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctxM.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxM.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FM) });
  await p.waitForTimeout(700);
  const tM = () => p.evaluate(() => window.__texts.slice());
  const cM = () => p.evaluate(() => (window.__texts = []));
  const setList = () => p.$$eval("#w-list li", ls => ls.map(l => ({ name: l.querySelector(".nm").firstChild.textContent, ok: !l.classList.contains("na"), why: l.querySelector(".why")?.textContent || "" })));
  const showImage = async i => { await cM(); await p.$$eval("#w-list li", (ls, i) => ls[i].querySelector(".nm").click(), i); await shareReady(p); return tM(); };
  await month(p, "2025-nov");
  check("the month's button says “Create My Month in Books”", (await p.$eval("#share-open", e => e.textContent)) === "Create My Month in Books", await p.$eval("#share-open", e => e.textContent));
  await cM(); await p.click("#share-open"); await shareReady(p);
  check("the dialog opens as a set, named My Month in Books", (await radioVal(p, "smode")) === "wrapped" && (await p.$eval("#share-h", e => e.textContent)) === "My Month in Books", await p.$eval("#share-h", e => e.textContent));
  check("the set lists The shelf, My month in numbers, and the optional images", show((await setList()).map(x => x.name)) === show(["The shelf", "My month in numbers", "Threads of the month", "Gut vs. rubric", "My reading profile", "Standouts", "Notes from my reading life"]), show(await setList()));
  check("the optional images start switched off, and the usual set needs no restoring", (await p.$$eval("#w-list li input", is => is.map(i => i.checked))).join() === "true,true,false,false,false,false,false" && (await p.$eval("#w-restore", e => e.hidden)), "");
  let tm = await tM();
  check("The shelf names the month and gives books and the average of those rated", tm.includes("MY MONTH IN BOOKS") && tm.includes("November 2025") && tm.includes("5 books · 4.3/5 average (4 rated)"), show(tm.slice(0, 6)));
  check("it shows only finished books (not Reading or DNF)", tm.includes("Paper Harbor") && !tm.some(t => /Still Going|Set Down/.test(t)), show(tm));
  check("the year's tools for top-pick shelves aren't offered for a month", (await p.$eval("#w-shelves", e => e.innerText.trim())) === "", await p.$eval("#w-shelves", e => e.innerText));
  tm = await showImage(1);
  check("My month in numbers gives pages, and time listened at the listening speed (12 hours at 1.5× is 8)",
    tm.includes("NOVEMBER 2025 · MY MONTH IN BOOKS") && tm.includes("1,140") && tm.includes("pages read") && tm.includes("8") && tm.includes("hours listened") && tm.includes("books by new-to-me authors"), show(tm));
  check("with only three of those measures, the average rating fills out the four", tm.includes("4.3") && tm.includes("average rating, out of 5") && /fills out the four/.test(await p.$eval("#w-basis", e => e.textContent)), show(tm));
  const th = tm.slice(tm.indexOf("THREADS OF THE MONTH"));
  check("with a genre chart, and the tags on two or more books, each with its number of books", tm.includes("GENRES") && show(th.slice(1, 7)) === show(["found family", "3", "grief", "2", "winter", "2"]), show(th));
  check("its heading is “My month in numbers”", tm.includes("My month in numbers"), show(tm.slice(0, 4)));
  const typeHeading = async t => { await cM(); await p.fill("#w-head-in", t); await p.waitForTimeout(500); await shareReady(p); return tM(); };
  check("a heading box under the list shows the usual heading as its placeholder", (await p.$eval("#w-head-in", i => i.placeholder)) === "My month in numbers", "");
  tm = await typeHeading("The shape of my reading");
  check("typing a heading redraws the image with it", tm.includes("The shape of my reading") && !tm.includes("My month in numbers"), show(tm.slice(0, 4)));
  check("and it's saved with the month's set choices", await p.evaluate(() => JSON.parse(localStorage.getItem("wrapup:month-set")).heads.mnumbers === "The shape of my reading"), await p.evaluate(() => localStorage.getItem("wrapup:month-set")));
  check("the list keeps the image's own name", (await setList())[1].name === "My month in numbers", show(await setList()));
  tm = await typeHeading("");
  check("clearing the box brings the usual heading back", tm.includes("My month in numbers") && !(await p.evaluate(() => JSON.parse(localStorage.getItem("wrapup:month-set")).heads)), show(tm.slice(0, 4)));
  await showImage(0);
  tm = await typeHeading("What I read");
  check("renaming The shelf moves the month up to the top line, so the image still says which month", tm.includes("What I read") && tm.includes("NOVEMBER 2025 · MY MONTH IN BOOKS"), show(tm.slice(0, 4)));
  await showImage(1);
  check("its notes say a book finished this month may have been started earlier", /may have been started earlier/.test(await p.$eval("#w-basis", e => e.textContent)), await p.$eval("#w-basis", e => e.textContent));
  await p.$$eval("#w-list li", ls => ls[2].querySelector("input").click()); await shareReady(p);
  tm = await showImage(2);
  const thr = tm.slice(tm.indexOf("Threads of the month"));
  check("switched on, Threads of the month lists the tags on two or more books, with their counts", show(thr.slice(2, 8)) === show(["3", "found family", "2", "grief", "2", "winter"]) && thr.includes("Tags on two or more of the 5 books I finished"), show(thr));
  check("and the usual set can be restored", !(await p.$eval("#w-restore", e => e.hidden)), "");
  const mlM = await setList();
  check("Gut vs. rubric needs three books with every matrix score this month, and says so", !mlM[3].ok && /at least three finished books with every matrix score/.test(mlM[3].why), show(mlM[3]));
  const outCount = async () => p.$eval("#w-pos", e => (e.textContent.match(/of (\d+)/) || [])[1]);
  const before = await outCount();
  await p.$$eval("#w-list li", ls => ls[6].querySelector("input").click()); await shareReady(p);
  check("switching on Notes shows a box for the note, and no image until there's something in it", (await p.$eval("#w-note", e => e.innerText)).includes("Your note for November 2025") && (await outCount()) === before, await p.$eval("#w-note", e => e.innerText));
  await cM(); await p.fill("#w-note-in", "Grief and winter, again.\n\nNext month, something lighter."); await p.waitForTimeout(500); await shareReady(p);
  tm = await tM();
  check("typing a note adds the image, and shows it", tm.includes("Notes from my reading life") && tm.includes("Grief and winter, again.") && tm.includes("Next month, something lighter.") && +(await outCount()) === +before + 1, show(tm));
  check("the note is kept in this browser, for that month", (await p.evaluate(() => localStorage.getItem("wrapup:note:2025-11"))) === "Grief and winter, again.\n\nNext month, something lighter." && /Kept in this browser until you clear it, not in your sheet\./.test(await p.$eval("#w-note", e => e.textContent)), await p.evaluate(() => JSON.stringify(localStorage)));
  {
    const p2 = await p.context().newPage();
    await p2.route(/^https?:\/\//, r => r.abort());
    await p2.goto("file://" + HTML); await p2.waitForTimeout(700);
    await p2.evaluate(() => (location.hash = "2025-nov")); await p2.waitForTimeout(400);
    await p2.click("#share-open"); await shareReady(p2);
    const k = await p2.$$eval("#w-list li", ls => ls.findIndex(l => /Notes from my reading life/.test(l.textContent)));
    if (!(await p2.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").checked, k))) { await p2.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").click(), k); await shareReady(p2); }
    check("and it's still there when the page is opened again", (await p2.$eval("#w-note-in", e => e.value)) === "Grief and winter, again.\n\nNext month, something lighter.", await p2.$eval("#w-note-in", e => e.value).catch(e => e.message));
    await p2.close();
  }
  await p.fill("#w-note-in", ""); await p.waitForTimeout(500); await shareReady(p);
  check("clearing the box forgets it", (await p.evaluate(() => localStorage.getItem("wrapup:note:2025-11"))) === null, "");
  await p.click("#w-restore-b"); await shareReady(p);
  check("restoring switches them off again", (await p.$$eval("#w-list li input", is => is.map(i => i.checked))).join() === "true,true,false,false,false,false,false" && (await p.$eval("#w-restore", e => e.hidden)), "");
  await showImage(1);
  let [dlM] = await Promise.all([p.waitForEvent("download"), p.click("#share-dl")]);
  check("an image is saved as my-month-in-books-2025-11-02.png", dlM.suggestedFilename() === "my-month-in-books-2025-11-02.png", dlM.suggestedFilename());
  [dlM] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click("#share-zip")]);
  check("and the set as my-month-in-books-2025-11.zip", dlM.suggestedFilename() === "my-month-in-books-2025-11.zip", dlM.suggestedFilename());
  await p.$$eval("#w-list li", ls => ls[1].querySelector("input").click()); await shareReady(p);
  await closeShare(p);
  await month(p, "2025-oct");
  await p.click("#share-open"); await shareReady(p);
  let ml = await setList();
  check("a month with one book and only pages can't make My month in numbers, and says why", !ml[1].ok && /Needs at least two things/.test(ml[1].why), show(ml));
  await closeShare(p);
  await month(p, "2025-sep");
  await p.click("#share-open"); await shareReady(p);
  ml = await setList();
  check("images switched off in one month stay off in the others", (await p.$$eval("#w-list li input", is => is.map(i => i.checked))).join() === "true,false,false,false,false,false,false", show(ml));
  await cM(); await p.$$eval("#w-list li", ls => ls[0].querySelector(".nm").click()); await shareReady(p);
  check("a heading typed in one month is used in the others", (await tM()).includes("What I read") && (await tM()).includes("SEPTEMBER 2025 · MY MONTH IN BOOKS"), show((await tM()).slice(0, 4)));
  await p.click("#w-head-reset"); await shareReady(p);
  check("and “Use …” puts the usual heading back", (await tM()).includes("September 2025") && (await p.$eval("#w-head-in", i => i.value)) === "", show((await tM()).slice(-6)));
  await p.$$eval("#w-list li", ls => ls[1].querySelector("input").click()); await shareReady(p);
  tm = await showImage(1);
  check("less than an hour of listening is given in minutes", tm.includes("30") && tm.includes("minutes listened"), show(tm));
  await closeShare(p);
  await month(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p);
  check("My Year in Books keeps its own images", (await setList()).length > 2 && (await setList())[0].name === "The year", show(await setList()));
  check("The year has no heading to rename", (await p.$eval("#w-head", e => e.innerHTML)) === "", await p.$eval("#w-head", e => e.innerHTML));
  await closeShare(p);
  await month(p, "2025-nov");
  await p.evaluate(() => [...document.querySelectorAll("svg .hit.click")].find(h => /Filter: Fantasy/.test(h.getAttribute("aria-label") || "")).dispatchEvent(new MouseEvent("click", { bubbles: true })));
  await p.waitForTimeout(400);
  await cM(); await p.click("#share-open"); await shareReady(p);
  tm = await tM();
  check("filtered to Fantasy, the month's set is about those books and says so", tm.some(t => /^MY MONTH IN BOOKS · .*FANTASY/.test(t)) && tm.some(t => /^2 books · /.test(t)), show(tm.slice(0, 6)));
  await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
  check("choosing One image makes the classic month image", (await p.$eval("#share-h", e => e.textContent)) === "Share image" && !(await p.$eval("#w-opts", e => !e.hidden)), "");
  await closeShare(p);
  await p.click("#share-open"); await shareReady(p);
  check("and the month's dialog opens that way next time", (await radioVal(p, "smode")) === "single", await radioVal(p, "smode"));
  await closeShare(p);
  await month(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p);
  check("the year's dialog still opens as My Year in Books", (await radioVal(p, "smode")) === "wrapped", await radioVal(p, "smode"));
  await ctxM.close();

  console.log("\nMy Month in Books: Gut vs. rubric for a month");
  const HMX = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Character pressure", "Style & Voice", "Conceptual Charge", "Structure & Form", "Affective Afterlife"];
  const FMX = csv([HMX,
    ["Rubric One", "Hale, Ann", "Finished", "2025-11-01", "2025-11-03", "Fantasy", 5, 4, 4, 4, 4, 4],
    ["Rubric Two", "Hale, Ann", "Finished", "2025-11-04", "2025-11-06", "Fantasy", 4, 4, 4, 4, 4, 4],
    ["Rubric Three", "Hale, Ann", "Finished", "2025-11-07", "2025-11-09", "Fantasy", 4, 3, 5, 4, 4, 4]]);
  const ctxX = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxX.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxX.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FMX) });
  await p.waitForTimeout(700);
  await month(p, "2025-nov");
  await p.click("#share-open"); await shareReady(p);
  await p.$$eval("#w-list li", ls => ls[3].querySelector("input").click()); await shareReady(p);
  await p.evaluate(() => (window.__texts = []));
  await p.$$eval("#w-list li", ls => ls[3].querySelector(".nm").click()); await shareReady(p);
  const txM = await p.evaluate(() => window.__texts.slice());
  check("with three books fully scored, the month's Gut vs. rubric shows their averages and the book furthest from its own",
    txM.includes("NOVEMBER 2025 · MY MONTH IN BOOKS") && txM.includes("Gut vs. rubric") && txM.some(t => /^My \w+ scoring criteria across 3 books/.test(t)) && txM.includes("My rating: 5.0") && txM.includes("Rubric score: 4.0") && (txM.includes("GUT ABOVE RUBRIC") || txM.includes("GUT BELOW RUBRIC")), show(txM));
  await ctxX.close();

  console.log("\nMy Month in Books: My reading profile");
  const HPr = ["Title", "Author", "Status", "Genre", "Format", "Page count", "Audio length", "Publication year", "Original language", "Author gender", "Bipoc author?", "Start date", "End date"];
  const PRr = [
    ["P One", "Hale, Ann", "Finished", "Fantasy", "Print", 300, "", 2024, "English", "Female", "", "2025-11-01", "2025-11-03"],
    ["P Two", "Sato, Ren", "Finished", "Science fiction", "Audiobook", "", 12, 2019, "Japanese", "Male", "Yes", "2025-11-02", "2025-11-09"],
    ["P Three", "Okoro, Bea", "Finished", "Literary", "Ebook", 250, "", 2025, "English", "Female", "Yes", "2025-11-05", "2025-11-15"],
    ["P Four", "Lind, Mo", "Finished", "Fantasy", "Print", 410, "", 1987, "Swedish", "Nonbinary", "", "2025-11-10", "2025-11-20"],
    ["P Five", "Roe, Sam", "Finished", "Literary", "Print", 180, "", 1938, "English", "Male", "", "2025-11-21", "2025-11-25"],
    ["P Six", "Poe, Tess", "Finished", "Literary", "Audiobook", "", 8, "", "", "", "", "2025-11-21", "2025-11-26"],
    ["P Seven", "Park, Min", "Finished", "Literary", "Print", 220, "", 2025, "Korean", "Female", "Yes", "2025-11-21", "2025-11-27"]];
  const ctxPr = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxPr.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  const openPr = async rows => {
    const pg = await ctxPr.newPage();
    pg.on("pageerror", e => check("no errors on the page", false, e.message));
    await pg.route(/^https?:\/\//, r => r.abort());
    await pg.goto("file://" + HTML);
    await pg.evaluate(() => localStorage.clear());
    await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HPr, ...rows])) });
    await pg.waitForTimeout(700);
    await month(pg, "2025-nov");
    await pg.click("#share-open"); await shareReady(pg);
    return pg;
  };
  const profIdx = 4;
  const showProfile = async pg => { await pg.evaluate(() => (window.__texts = [])); await pg.$$eval("#w-list li", (ls, k) => ls[k].querySelector(".nm").click(), profIdx); await shareReady(pg); return pg.evaluate(() => window.__texts.slice()); };
  p = await openPr(PRr);
  await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").click(), profIdx); await shareReady(p);
  let ptx = await showProfile(p);
  const secLabels = t => t.filter(x => /^(HOW I READ THEM|WHEN THEY WERE PUBLISHED|ORIGINALLY WRITTEN IN|AUTHORS|BIPOC AUTHORS)$/.test(x));
  check("switched on, it shows format, publication decades, and original languages", show(secLabels(ptx)) === show(["HOW I READ THEM", "WHEN THEY WERE PUBLISHED", "ORIGINALLY WRITTEN IN"]), show(ptx));
  check("with the books that have no year or language said on the image", ptx.includes("1 book with no publication year") && ptx.includes("1 book with no original language recorded"), show(ptx));
  check("author gender and BIPOC authors are offered, both off", (await p.$$eval("#w-copts input", is => is.map(i => i.checked))).join() === "false,false" && !ptx.includes("AUTHORS"), await p.$eval("#w-copts", e => e.innerText));
  await p.$eval('#w-copts input[data-opt="gender"]', i => i.click()); await shareReady(p);
  ptx = await showProfile(p);
  check("switching on author gender adds Authors, with every recorded value its own row, and makes room by leaving one out", show(secLabels(ptx)) === show(["WHEN THEY WERE PUBLISHED", "AUTHORS"]) && ["Female", "Male", "Nonbinary", "Not recorded"].every(v => ptx.includes(v)) && !ptx.includes("Other"), show(ptx));
  check("its notes say what was left out for room", /Left out for room: How I read them and Originally written in/.test(await p.$eval("#w-basis", e => e.textContent)), await p.$eval("#w-basis", e => e.textContent));
  await p.$eval('#w-copts input[data-opt="bipoc"]', i => i.click()); await shareReady(p);
  ptx = await showProfile(p);
  check("BIPOC authors joins Authors as a line, as books marked", ptx.includes("3 of 7 books marked as by BIPOC authors") && !ptx.includes("BIPOC AUTHORS"), show(ptx));
  check("the choices are saved with the month's set", await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("wrapup:month-set")).opts) === '{"mprofile":{"gender":true,"bipoc":true}}'), await p.evaluate(() => localStorage.getItem("wrapup:month-set")));
  await p.close();
  // one genre: My month in numbers charts formats, so the profile leaves them out
  p = await openPr(PRr.map(r => { r = r.slice(); r[3] = "Fantasy"; return r; }));
  await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").click(), profIdx); await shareReady(p);
  ptx = await showProfile(p);
  check("when My month in numbers already charts formats, the profile doesn't repeat them", show(secLabels(ptx)) === show(["WHEN THEY WERE PUBLISHED", "ORIGINALLY WRITTEN IN"]), show(ptx));
  await p.close();
  p = await openPr(PRr.slice(0, 4));
  check("with fewer than five books it isn't available, and says why", await p.$$eval("#w-list li", (ls, k) => ls[k].classList.contains("na") && /at least 5 books/.test(ls[k].textContent), profIdx), "");
  await ctxPr.close();

  console.log("\nMy Month in Books: Standouts");
  const HS = ["Title", "Author", "Status", "Genre", "Format", "Page count", "Audio length", "Listening speed", "Publication year", "Start date", "End date", "Series", "Series #"];
  const SR = [
    ["S Long", "Hale, Ann", "Finished", "Fantasy", "Print", 612, "", "", 2024, "2025-11-01", "2025-11-03", "Roads", 2],
    ["S Courier", "Sato, Ren", "Finished", "Fantasy", "Audiobook", "", 12, 1.5, 2019, "2025-11-02", "2025-11-09", "Moon", 7],
    ["S Field", "Okoro, Bea", "Finished", "Fantasy", "Ebook", 250, "", "", 2025, "2025-11-05", "2025-11-15"],
    ["S Harbor", "Lind, Mo", "Finished", "Fantasy", "Print", 410, "", "", 1938, "2025-11-10", "2025-11-20"],
    ["S Ink", "Roe, Sam", "Finished", "Fantasy", "Audiobook", "", 9.5, "", 1938, "2025-11-21", "2025-11-25"]];
  const ctxS = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxS.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxS.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HS, ...SR])) });
  await p.waitForTimeout(700);
  await month(p, "2025-nov");
  await p.click("#share-open"); await shareReady(p);
  const soIdx = 5;
  const showSO = async () => { await p.evaluate(() => (window.__texts = [])); await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector(".nm").click(), soIdx); await shareReady(p); return p.evaluate(() => window.__texts.slice()); };
  await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").click(), soIdx); await shareReady(p);
  let so = await showSO();
  check("Standouts shows the longest read, the longest audiobook by its length, and the oldest book", ["LONGEST READ", "S Long", "612 pages", "LONGEST AUDIOBOOK", "S Courier", "OLDEST BOOK", "S Harbor", "Published 1938"].every(t => so.includes(t)), show(so));
  check("a tie is said, naming the other book", so.includes("Tied with S Ink"), show(so));
  check("the newest book is shown when it differs from the oldest", so.includes("NEWEST BOOK") && so.includes("Published 2025"), show(so));
  check("furthest into a series, held by a book already shown, is said under it", so.join(" ").includes("Also furthest into a series: book 7 of Moon") && !so.includes("FURTHEST INTO A SERIES"), show(so));
  check("the longest audiobook is the longest by its own length, with the listening time at the reader's speed under it", so.includes("12 hours") && so.includes("8 hours at 1.5×") && !so.includes("9.5 hours"), show(so));
  await p.$eval('#w-copts input[data-opt="hideSpeed"]', i => i.click()); await shareReady(p);
  so = await showSO();
  check("and the listening speed can be hidden", so.includes("12 hours") && !so.some(t => /1\.5×/.test(t)), show(so));
  check("nothing about ratings or speed", !so.some(t => /rated|rating|quickest|days/i.test(t)), show(so));
  await p.selectOption("#w-copts select", { label: "S Long · Ann Hale" }); await shareReady(p);
  so = await showSO();
  check("choosing a pick puts it first, and a fact it also holds is said under it instead of another book taking the spot", so.includes("MY PICK OF THE MONTH") && so.join(" ").includes("Also my longest read: 612 pages") && !so.includes("LONGEST READ"), show(so));
  check("the pick is kept for this month only", await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("wrapup:month-set")).opts.msuper).filter(k => k.startsWith("pick")).join() === "pick:2025-11"), await p.evaluate(() => localStorage.getItem("wrapup:month-set")));
  // three books at Series #2 (and three at the same year): neither spot stands out
  const SR2 = [
    ["T One", "Hale, Ann", "Finished", "Fantasy", "Print", 600, "", "", 2020, "2025-11-01", "2025-11-03", "A", 2],
    ["T Two", "Sato, Ren", "Finished", "Fantasy", "Print", 300, "", "", 2020, "2025-11-04", "2025-11-06", "B", 2],
    ["T Three", "Okoro, Bea", "Finished", "Fantasy", "Print", 200, "", "", 2020, "2025-11-07", "2025-11-09", "C", 2],
    ["T Four", "Lind, Mo", "Finished", "Fantasy", "Print", 100, "", "", 1990, "2025-11-10", "2025-11-12", "", ""]];
  await closeShare(p);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HS, ...SR2])) });
  await p.waitForTimeout(700);
  await month(p, "2025-nov");
  await p.click("#share-open"); await shareReady(p);
  so = await showSO();
  check("a spot three books share is left out, and a series standout needs book 3 or later", so.includes("LONGEST READ") && so.includes("OLDEST BOOK") && !so.includes("NEWEST BOOK") && !so.some(t => /SERIES|Book 2 of/.test(t)), show(so));
  await ctxS.close();

  console.log("\nMy Year in Books: the month's profile, Standouts, and notes");
  {
    const HY = ["Title", "Author", "Status", "Genre", "Format", "Form", "Page count", "Audio length", "Publication year", "Original language", "Series", "Series #", "Start date", "End date"];
    const YR = [
      ["Y One", "Hale, Ann", "Finished", "Fantasy", "Print", "Prose", 640, "", 2024, "English", "", "", "2025-01-02", "2025-01-10"],
      ["Y Two", "Sato, Ren", "Finished", "Fantasy", "Audiobook", "Prose", "", 14, 2013, "Japanese", "", "", "2025-02-02", "2025-02-10"],
      ["Y Three", "Okoro, Bea", "Finished", "Literary", "Ebook", "Prose", 250, "", 2006, "Igbo", "", "", "2025-03-02", "2025-03-10"],
      ["Y Four", "Lind, Mo", "Finished", "Literary", "Print", "Prose", 410, "", 1994, "Swedish", "", "", "2025-04-02", "2025-04-10"],
      ["Y Five", "Roe, Sam", "Finished", "Literary", "Print", "Prose", 180, "", 1983, "Korean", "", "", "2025-05-02", "2025-05-10"],
      ["Y Six", "Poe, Tess", "Finished", "Literary", "Audiobook", "Prose", "", 8, 1975, "Spanish", "", "", "2025-06-02", "2025-06-10"],
      ["Y Seven", "Park, Min", "Finished", "Literary", "Print", "Prose", 220, "", 1962, "German", "", "", "2025-07-02", "2025-07-10"],
      ["Y Eight", "Vale, Io", "Finished", "Literary", "Print", "Prose", 300, "", 1951, "English", "", "", "2025-08-02", "2025-08-10"],
      ["Y Nine", "Ash, Al", "Finished", "Literary", "Print", "Prose", 330, "", 1946, "English", "Long Road", 9, "2025-09-02", "2025-09-10"],
      ["Moth 1", "Kiri, Jun", "Finished", "Fantasy", "Print", "Manga", 180, "", 2023, "Japanese", "Moth Road", 1, "2025-10-01", "2025-10-02"],
      ["Moth 2", "Kiri, Jun", "Finished", "Fantasy", "Print", "Manga", 180, "", 2023, "Japanese", "Moth Road", 2, "2025-10-03", "2025-10-04"],
      ["Moth 3", "Kiri, Jun", "Finished", "Fantasy", "Print", "Manga", 180, "", 2023, "Japanese", "moth road", 3, "2025-10-05", "2025-10-06"]];
    const ctxY = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxY.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    });
    p = await ctxY.newPage();
    p.on("pageerror", e => check("no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + HTML);
    await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HY, ...YR])) });
    await p.waitForTimeout(700);
    await p.click("#wrap-open"); await shareReady(p);
    const yList = () => p.$$eval("#w-list li", ls => ls.map(l => ({ name: l.querySelector(".nm").textContent.trim(), on: l.querySelector("input").checked })));
    const yIdx = async name => (await yList()).findIndex(x => x.name.startsWith(name)); // the name may run on into "2 images"
    let yl = await yList();
    const tail = yl.slice(-5);
    check("the year offers My reading profile, Standouts, A year in series, and Notes from my reading year, off, before The whole shelf, which comes last", ["My reading profile", "Standouts", "A year in series", "Notes from my reading year", "The whole shelf"].every((t, i) => tail[i].name.startsWith(t)) && tail.slice(0, 4).every(x => !x.on) && tail[4].on, show(yl));
    const turnOn = async name => { await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").click(), await yIdx(name)); await shareReady(p); };
    const showY = async name => { await p.evaluate(() => (window.__texts = [])); await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector(".nm").click(), await yIdx(name)); await shareReady(p); return p.evaluate(() => window.__texts.slice()); };
    await turnOn("My reading profile");
    let yt = await showY("My reading profile");
    check("the year's profile has the year's top line", yt.some(t => /^MY 2025 IN BOOKS/.test(t)), show(yt));
    check("on one image, it shows every format, eight rows of decades before adding the rest together, and every language",
      ["Print", "Ebook", "Audiobook", "2020s", "2010s", "2000s", "1990s", "1980s", "1970s", "1960s", "Earlier", "ORIGINALLY WRITTEN IN", "English", "Japanese", "Igbo", "Swedish", "Korean", "Spanish", "German"].every(t => yt.includes(t)) && !yt.includes("Other") && !yt.includes("1950s") && !/images/.test((await yList())[await yIdx("My reading profile")].name), show(yt));
    await turnOn("Standouts");
    yt = await showY("Standouts");
    check("the year's Standouts name its most-read series, with its latest book's cover, counting volumes, however the Series is written", yt.includes("MOST-READ SERIES") && yt.includes("Moth Road") && yt.join(" ").includes("3 volumes this year") && yt.includes("Moth 3") && yt.includes("Jun Kiri"), show(yt));
    check("and not how far into a series a book is", !yt.includes("FURTHEST INTO A SERIES") && !yt.some(t => /Book 9 of/.test(t)), show(yt));
    await p.selectOption("#w-copts select", { label: "Y Two · Ren Sato" }); await shareReady(p);
    yt = await showY("Standouts");
    check("Standouts in the year offers a pick of the year", yt.includes("MY PICK OF THE YEAR") && yt.includes("Y Two") && yt.includes("LONGEST READ"), show(yt));
    check("kept for the year, apart from any month's", await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("wrapup:wrapped:2025")).opts.ysuper).filter(k => k.startsWith("pick")).join() === "pick:2025"), await p.evaluate(() => localStorage.getItem("wrapup:wrapped:2025")));
    await turnOn("Notes from my reading year");
    check("the note box names the year", (await p.$eval("#w-note label", e => e.textContent)) === "Your note for 2025" && /for this year alone/.test(await p.$eval("#w-note", e => e.textContent)), await p.$eval("#w-note", e => e.textContent));
    await p.fill("#w-note-in", "A year of long listens."); await p.waitForTimeout(500); await shareReady(p);
    yt = await p.evaluate(() => window.__texts.slice());
    check("a note adds Notes from my reading year to the set", yt.includes("Notes from my reading year") && yt.some(t => /A year of long listens/.test(t)), show(yt));
    // a set saved before these images existed, with The whole shelf last: they join before it, switched off
    await closeShare(p);
    await p.evaluate(() => localStorage.setItem("wrapup:wrapped:2025", JSON.stringify({ order: ["year", "top", "themes", "months", "matrix", "shelf"], off: [] })));
    await p.click("#wrap-open"); await shareReady(p);
    yl = await yList();
    check("in a set saved with The whole shelf last, new images join before it, off", yl[yl.length - 1].name.startsWith("The whole shelf") && yl.slice(-4, -1).every(x => !x.on), show(yl));
    await ctxY.close();
  }

  console.log("\nMy Year in Books: Threads of the year");
  {
    const HT = ["Title", "Author", "Status", "Genre", "Rating", "Series", "Series #", "Start date", "End date", "Tags"];
    const tb = (t, a, r, i, tags, series = "", num = "") => [t, a, "Finished", "Fantasy", r, series, num, `2025-${String(i).padStart(2, "0")}-01`, `2025-${String(i).padStart(2, "0")}-05`, tags];
    // river 5 titles, grief 4 (half of them also river), ferry 3 (all also river), salt 3, Fantasy 6 (also a Genre),
    // moon 4 volumes of one series
    const TR = [
      tb("Alder", "Hale, Ann", 5, 1, "river, grief, Fantasy"),
      tb("Birch", "Okoro, Bea", 4, 2, "river, grief, ferry, Fantasy"),
      tb("Cedar", "Lind, Mo", 3, 3, "river, ferry, Fantasy"),
      tb("Damson", "Roe, Sam", 4.5, 4, "river, ferry, Fantasy"),
      tb("Elm", "Poe, Tess", 2, 5, "river, Fantasy"),
      tb("Fir", "Park, Min", 4, 6, "grief, Fantasy"),
      tb("Gorse", "Vale, Io", 3.5, 7, "salt"),
      tb("Holly", "Ash, Al", 4, 8, "grief, salt"),
      tb("Ivy", "Moss, Kit", 3, 8, "salt"),
      ...[1, 2, 3, 4].map(k => tb(`Moon ${k}`, "Kiri, Jun", 4, 8 + k, "moon", "Moon", k))];
    const ctxT = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxT.addInitScript(() => {
      window.__texts = [];
      window.__xy = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, x, ...r) { window.__texts.push(String(t)); window.__xy.push([String(t), x]); return f.call(this, t, x, ...r); };
    });
    const openT = async (saved, rows = TR) => {
      const pg = await ctxT.newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => r.abort());
      await pg.goto("file://" + HTML);
      await pg.evaluate(v => { localStorage.clear(); if (v) localStorage.setItem("wrapup:wrapped:2025", v); }, saved || "");
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HT, ...rows])) });
      await pg.waitForTimeout(700);
      await pg.click("#wrap-open"); await shareReady(pg);
      return pg;
    };
    const tList = pg => pg.$$eval("#w-list li", ls => ls.map(l => ({ name: l.querySelector(".nm").textContent.trim(), on: l.querySelector("input").checked })));
    const tShow = async (pg, name, page = 0) => {
      await pg.evaluate(() => { window.__texts = []; window.__xy = []; });
      await pg.$$eval("#w-list li", (ls, n) => [...ls].find(l => l.querySelector(".nm").textContent.trim().startsWith(n)).querySelector(".nm").click(), name); await shareReady(pg);
      for (let k = 0; k < page; k++) { await pg.evaluate(() => (window.__texts = [])); await pg.click("#w-next"); await shareReady(pg); }
      return pg.evaluate(() => window.__texts.slice());
    };
    const redrawT = async pg => { await pg.evaluate(() => { window.__texts = []; document.querySelector('input[name="stheme"]:checked').dispatchEvent(new Event("change")); }); await shareReady(pg); return pg.evaluate(() => window.__texts.slice()); };
    const tagRows = pg => pg.$$eval("#w-threads .w-pick-list[data-list=tags] label", ls => ls.map(l => l.innerText.replace(/\s+/g, " ").trim()));
    const tick = async (pg, sel) => { await pg.$eval(sel, i => i.click()); await shareReady(pg); };
    const stored = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("wrapup:threads:2025") || "null"));
    p = await openT();
    let tl = await tList(p);
    const ti = tl.findIndex(x => x.name.startsWith("Threads of the year"));
    check("Threads of the year is in the usual set, with Genres and tags offered after it, off", ti > -1 && tl[ti].on && tl[ti + 1].name.startsWith("Genres and tags") && !tl[ti + 1].on, show(tl));
    let tt = await tShow(p, "Threads of the year");
    check("it suggests the tags on the most titles, each with its number of books",
      ["Threads of the year", "Recurring interests across my reading", "river", "5 books", "grief", "4 books", "salt", "3 books"].every(x => tt.includes(x)) && tt.indexOf("river") < tt.indexOf("grief") && tt.indexOf("grief") < tt.indexOf("salt"), show(tt));
    check("not a tag that's also a genre, one with most of its books in a thread already suggested, or one series' volumes", !tt.includes("Fantasy") && !tt.includes("ferry") && !tt.includes("moon"), show(tt));
    check("its covers are the highest-rated books, up to four, one per title", ["Alder", "Birch", "Cedar", "Damson", "Fir", "Gorse", "Holly", "Ivy"].every(x => tt.includes(x)) && !tt.includes("Elm"), show(tt));
    const coverX = async (a, b) => p.evaluate(([a, b]) => { const f = t => window.__xy.find(x => x[0] === t)?.[1]; return f(b) - f(a); }, [a, b]);
    let dx = await coverX("Alder", "Damson");
    check("a thread with four covers spaces the image for four, the last ending at the margin", Math.abs(dx - 3 * ((1080 - 144 - 143 - 10) / 3)) < 0.5, dx);
    let tb2 = await p.$eval("#w-basis", e => e.textContent);
    check("its notes give the rule for a suggestion", /Suggested threads: tags on at least 3 books, from at least three different titles or series\. Volumes of one series count as one title\. 5 tags meet that\./.test(tb2) && /isn't suggested, nor is one with more than half its books in a thread suggested before it/.test(tb2), tb2);
    let rows = await tagRows(p);
    check("its list offers every tag that meets the minimum, the suggestions ticked and first, a genre marked", show(rows) === show(["river · 5 titles 5", "grief · 4 titles 4", "salt · 3 titles 3", "Fantasy · 6 titles · also a genre 6", "ferry · 3 titles 3"]) && show(await p.$$eval("#w-threads [data-tag]", is => is.filter(i => i.checked).map(i => i.dataset.tag))) === show(["river", "grief", "salt"]), show(rows));
    await p.$eval("#w-th-all", i => i.click()); await p.waitForTimeout(150);
    rows = await tagRows(p);
    check("tags below the minimum can be shown, volumes of one series counted as one title", rows.includes("moon · 1 title 4"), show(rows));
    await tick(p, '#w-threads [data-tag="ferry"]');
    tl = await tList(p);
    check("ticking a fourth tag makes the suggestions my picks, on two images", show(await stored(p)) === show([{ t: "river", name: "", books: [] }, { t: "grief", name: "", books: [] }, { t: "salt", name: "", books: [] }, { t: "ferry", name: "", books: [] }]) && tl.find(x => x.name.startsWith("Threads")).name.includes("2 images"), show(tl));
    tt = await tShow(p, "Threads of the year", 1);
    check("shared two and two, the second image continued", tt.includes("Threads of the year, continued") && tt.includes("salt") && tt.includes("ferry") && !tt.includes("river"), show(tt));
    await tShow(p, "Threads of the year");
    await p.$eval('#w-threads details[data-t="river"]', d => (d.open = true));
    await p.fill('#w-threads input[data-name="river"]', "Down to the water"); await p.waitForTimeout(500); await shareReady(p);
    tt = await redrawT(p);
    check("a thread can be renamed, and keeps its tag in the notes", tt.includes("Down to the water") && !tt.includes("river") && /“Down to the water” is the name you gave the tag river\./.test(await p.$eval("#w-basis", e => e.textContent)), show(tt));
    check("and the name box keeps its place while the image redraws", await p.evaluate(() => document.activeElement?.dataset.name === "river"), "");
    await tick(p, '#w-threads details[data-t="river"] input[data-book]');
    tt = await redrawT(p);
    const rb = (await stored(p))[0].books;
    check("covers can be chosen for a thread", rb.length === 1 && /covers you chose/.test(await p.$eval('#w-threads details[data-t="river"] summary', e => e.textContent)), show(await stored(p)));
    await p.$eval("#w-th-all", i => i.checked || i.click()); await p.waitForTimeout(150);
    await tick(p, '#w-threads [data-tag="moon"]');
    tt = await tShow(p, "Threads of the year", 1);
    tb2 = await p.$eval("#w-basis", e => e.textContent);
    check("a tag below the minimum can be picked, and the notes say so", tt.includes("moon") && /moon is below the minimum for a suggested thread \(at least 3 books, from at least three different titles or series\), and is here because you picked it\./.test(tb2), tb2);
    await tick(p, "#w-th-reset");
    tt = await tShow(p, "Threads of the year");
    check("going back to the suggestions forgets the picks", (await stored(p)) === null && tt.includes("river") && !tt.includes("Down to the water"), show(tt));
    await tick(p, '#w-threads [data-tag="river"]');
    await tick(p, '#w-threads [data-tag="grief"]');
    tt = await tShow(p, "Threads of the year");
    dx = await coverX("Gorse", "Ivy");
    check("when no thread on an image has four covers, it keeps the spacing for three", tt.includes("salt") && !tt.includes("river") && Math.abs(dx - 640) < 0.5, dx);
    await p.close();
    // a set saved before 1.22.0: Threads of the year takes Genres and tags' place, and a heading typed for that stays with it
    p = await openT(JSON.stringify({ order: ["year", "top", "themes", "months", "shelf"], off: [], heads: { themes: "What I tagged" } }));
    tl = await tList(p);
    check("in a set saved before, Threads of the year takes Genres and tags' place, which joins after it, off", show(tl.map(x => x.name.replace(/\s*\d+ images?$/, "") + (x.on ? "" : " (off)")).slice(0, 4)) === show(["The year", "My top reads", "Threads of the year", "Genres and tags (off)"]), show(tl));
    await p.$$eval("#w-list li", ls => [...ls].find(l => /Genres and tags/.test(l.textContent)).querySelector("input").click()); await shareReady(p);
    tt = await tShow(p, "Genres and tags");
    const t3 = await tShow(p, "Threads of the year");
    check("and the heading typed for Genres and tags stays on Genres and tags", tt.includes("What I tagged") && t3.includes("Threads of the year") && !t3.includes("What I tagged"), show(tt));
    await p.close();
    // one tag meets the minimum: the image needs two, so it isn't made, but tags can still be picked
    p = await openT("", [tb("Atlas", "Hale, Ann", 4, 1, "maps"), tb("Bay", "Okoro, Bea", 4, 2, "maps, tides"), tb("Cove", "Lind, Mo", 4, 3, "maps, tides"), tb("Dune", "Roe, Sam", 4, 4, "")]);
    const why = await p.$$eval("#w-list li", ls => [...ls].find(l => /Threads of the year/.test(l.textContent)).textContent);
    check("with one suggestion, Threads of the year says what it needs and that tags can be picked", /Needs two tags that each come up on at least 3 books, from at least three different titles or series\. You can pick tags of your own below\./.test(why), why);
    const intro = await p.$eval("#w-threads .h3sub", e => e.textContent);
    check("and its list ticks nothing, naming the one tag suggested", /^Only one tag, maps, is suggested this year, and the image needs two\./.test(intro) && !(await p.$$eval("#w-threads [data-tag]", is => is.some(i => i.checked))), intro);
    await tick(p, '#w-threads [data-tag="maps"]');
    tl = await tList(p);
    tt = await tShow(p, "Threads of the year");
    check("picking a tag makes the image, with that one thread", tl.find(x => x.name.startsWith("Threads")).on && tt.includes("maps") && tt.includes("3 books"), show(tt));
    await ctxT.close();
  }

  console.log("\nMy Year in Books: A year in series");
  {
    const HS2 = ["Title", "Author", "Status", "Rating", "Series", "Series #", "Format", "Form", "Page count", "Audio length", "Listening speed", "Start date", "End date"];
    let mo = 0;
    const sb = (t, a, r, series, num, format, form, pages, audio = "", speed = "") => { mo++; return [t, a, "Finished", r, series, num, format, form, pages, audio, speed, `2025-${String(1 + (mo % 12)).padStart(2, "0")}-01`, `2025-${String(1 + (mo % 12)).padStart(2, "0")}-0${1 + Math.floor(mo / 12) + 1}`]; };
    const SR3 = [
      sb("Moth 1", "Kiri, Jun", 4, "Moth Road", 1, "Print", "Manga", 180),
      sb("Moth 2", "Kiri, Jun", 4, "Moth Road", 2, "Print", "Manga", 180),
      sb("Moth 3", "Kiri, Jun", 4, "Moth Road", 3, "Print", "Manga", 180),
      sb("Long One", "Ash, Al", 5, "Long Road", 1, "Audiobook", "Prose", "", "10:00", 1.25),
      sb("Long Two", "Ash, Al", 4, "Long Road", 2, "Print", "Prose", 300),
      sb("Long Four", "Ash, Al", "", "Long Road", 4, "Ebook", "Prose", ""),
      sb("Leviathan", "Corey, James", 3.5, "The Expanse", 1, "Print", "Prose", 500),
      sb("Caliban", "Abraham, Dan", 3, "the expanse", 2, "Print", "Prose", 600),
      sb("Hill One", "Vale, Io", 5, "Quiet Hills", 1, "Print", "Prose", 200),
      sb("Hill Two", "Vale, Io", 5, "Quiet Hills", 2, "Print", "Prose", 210),
      sb("Solo A", "Roe, Sam", 2, "Solo", 1, "Print", "Prose", 100),
      sb("Solo B", "Roe, Sam", 2, "Solo", 2, "Print", "Prose", 100),
      sb("Lone", "Poe, Tess", 3, "One Off", 3, "Print", "Prose", 90),
      sb("Plain", "Park, Min", 4, "", "", "Print", "Prose", 250)];
    const ctxS2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxS2.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    });
    const openS = async rows => {
      const pg = await ctxS2.newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => r.abort());
      await pg.goto("file://" + HTML);
      await pg.evaluate(() => localStorage.clear());
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HS2, ...rows])) });
      await pg.waitForTimeout(700);
      await pg.click("#wrap-open"); await shareReady(pg);
      return pg;
    };
    const sList = pg => pg.$$eval("#w-list li", ls => ls.map(l => ({ name: l.querySelector(".nm").textContent.trim(), on: l.querySelector("input").checked, na: l.classList.contains("na") })));
    const sShow = async (pg, page = 0) => {
      await pg.evaluate(() => (window.__texts = []));
      await pg.$$eval("#w-list li", ls => [...ls].find(l => l.querySelector(".nm").textContent.trim().startsWith("A year in series")).querySelector(".nm").click()); await shareReady(pg);
      for (let k = 0; k < page; k++) { await pg.evaluate(() => (window.__texts = [])); await pg.click("#w-next"); await shareReady(pg); }
      return pg.evaluate(() => window.__texts.slice());
    };
    const sRows = pg => pg.$$eval("#w-series .w-pick-list label", ls => ls.map(l => (l.querySelector("input").checked ? "[x] " : "[ ] ") + l.innerText.replace(/\s+/g, " ").trim()));
    const sStored = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("wrapup:series:2025") || "null"));
    p = await openS(SR3);
    let sl = await sList(p);
    const si = sl.findIndex(x => x.name.startsWith("A year in series"));
    check("A year in series is offered, off, after Standouts", si > -1 && !sl[si].on && !sl[si].na && sl[si - 1].name.startsWith("Standouts"), show(sl));
    await p.$$eval("#w-list li", ls => [...ls].find(l => /A year in series/.test(l.textContent)).querySelector("input").click()); await shareReady(p);
    let st = await sShow(p);
    check("it suggests the four series with the most books, ties to the higher average rating, novels and manga alike",
      ["A year in series", "The series I read the most books of in 2025", "Long Road", "Moth Road", "Quiet Hills", "The Expanse"].every(x => st.includes(x)) && st.indexOf("Long Road") < st.indexOf("Moth Road") && st.indexOf("Quiet Hills") < st.indexOf("The Expanse") && !st.includes("Solo"), show(st));
    check("each with its volumes, ratings in series order, pages and hours apart, and what wasn't counted",
      ["Books 1–2, 4", "Rated 5 · 4 · 1 not rated", "300 pages · 8 hours listened · 1 without a page count", "Vols. 1–3", "Rated 4 each", "540 pages", "Rated 3.5 · 3", "1,100 pages"].every(x => st.includes(x)), show(st));
    check("a series written two ways, by two authors, is one series naming both", st.includes("James Corey and Dan Abraham") && !st.includes("the expanse"), show(st));
    let sbas = await p.$eval("#w-basis", e => e.textContent);
    check("its notes give the rule", /Suggested: the series with the most books finished in 2025, at least two each \(5 series have that\)\. Ties go to the higher average rating, then the name\./.test(sbas), sbas);
    let sr = await sRows(p);
    check("its list ticks the suggestions, first, then the other series with two or more books", show(sr) === show(["[x] Long Road · Al Ash 3", "[x] Moth Road · Jun Kiri 3", "[x] Quiet Hills · Io Vale 2", "[x] The Expanse · James Corey and Dan Abraham 2", "[ ] Solo · Sam Roe 2"]), show(sr));
    await p.$eval('#w-series [data-series="solo"]', i => i.click()); await shareReady(p);
    sl = await sList(p);
    check("picking a fifth makes the suggestions my picks, on two images", show(await sStored(p)) === show(["long road", "moth road", "quiet hills", "the expanse", "solo"]) && sl.find(x => x.name.startsWith("A year in series")).name.includes("2 images"), show(await sStored(p)));
    st = await sShow(p, 1);
    check("shared three and two, the second continued, under the picks' own subtitle", st.includes("A year in series, continued") && st.includes("Series I read in 2025") && st.includes("The Expanse") && st.includes("Solo") && !st.includes("Long Road"), show(st));
    await p.$eval("#w-se-all", i => i.click()); await p.waitForTimeout(150);
    sr = await sRows(p);
    check("series with one book this year can be shown and picked", sr.includes("[ ] One Off · Tess Poe 1"), show(sr));
    await p.$eval("#w-se-reset", b => b.click()); await shareReady(p);
    check("going back to the suggestions forgets the picks", (await sStored(p)) === null, "");
    await p.close();
    p = await openS([sb("Alone", "Hale, Ann", 4, "Single", 1, "Print", "Prose", 100), sb("Other", "Okoro, Bea", 4, "", "", "Print", "Prose", 100)]);
    sl = await sList(p);
    const sx = sl.find(x => x.name.startsWith("A year in series"));
    check("with no series of two or more books, it isn't offered, and says why", sx && sx.na && /Needs Series filled in, with a series that has two or more books finished this year\./.test(sx.name), show(sx));
    await ctxS2.close();
  }

  console.log("\nMy Year in Books: Gut vs. rubric, and When gut and rubric disagree");
  {
    const HG = ["Title", "Author", "Status", "Rating", "Character pressure", "Style & Voice", "Conceptual Charge", "Structure & Form", "Affective Afterlife", "Matrix Average", "Start date", "End date"];
    const gb = (t, a, r, avg, i) => [t, a, "Finished", r, avg, avg, avg, avg, avg, avg, `2025-${String(1 + (i % 12)).padStart(2, "0")}-01`, `2025-${String(1 + (i % 12)).padStart(2, "0")}-05`];
    const logOf = (up, down, extra = []) => {
      const rows = [];
      let i = 0;
      for (let k = 1; k <= up; k++) rows.push(gb(`Above Book ${k}`, "Hale, Ann", 5, 4, i++));
      for (let k = 1; k <= down; k++) rows.push(gb(`Below Book ${k}`, "Sato, Ren", 2, 3, i++));
      for (let k = 1; k <= 6; k++) rows.push(gb(`Even Book ${k}`, "Okoro, Bea", 4, 4, i++));
      rows.push(gb("Near Book", "Lind, Mo", 4, 3.7, i++));
      extra.forEach(([t, r, avg]) => rows.push(gb(t, "Park, Min", r, avg, i++)));
      return csv([HG, ...rows]);
    };
    const ctxG = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxG.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    });
    const gvr = async (up, down, extra, saved) => {
      const pg = await ctxG.newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => r.abort());
      await pg.goto("file://" + HTML);
      if (saved) await pg.evaluate(v => localStorage.setItem("wrapup:wrapped:2025", v), saved);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(logOf(up, down, extra)) });
      await pg.waitForTimeout(700);
      await pg.click("#wrap-open"); await shareReady(pg);
      const li = await pg.$$eval("#w-list li", ls => ls.map(l => l.querySelector(".nm").textContent.trim()));
      const shot = async name => {
        const k = li.findIndex(t => t.startsWith(name));
        if (k < 0) return [];
        await pg.evaluate(() => (window.__texts = []));
        await pg.$$eval("#w-list li", (ls, k) => ls[k].querySelector(".nm").click(), k); await shareReady(pg);
        return pg.evaluate(() => window.__texts.slice());
      };
      const one = await shot("Gut vs. rubric"), two = await shot("When gut and rubric disagree");
      await pg.close();
      return { li, one, two };
    };
    let g = await gvr(2, 5);
    const gi = g.li.findIndex(t => t.startsWith("Gut vs. rubric"));
    check("a year has Gut vs. rubric, then When gut and rubric disagree as its own image in the list", gi > -1 && g.li[gi + 1].startsWith("When gut and rubric disagree"), show(g.li));
    check("Gut vs. rubric leads with the average overall rating beside the average rubric score, across the same books, out of 5",
      g.one.includes("Comparing my overall ratings with my five scoring criteria across 14 books") && g.one.includes("3.4") && g.one.includes("out of 5") && g.one.includes("Average overall rating") && g.one.includes("3.6") && g.one.includes("Average rubric score") && g.one.indexOf("Average rubric score") < g.one.indexOf("Character pressure"), show(g.one));
    check("then how often my rating was higher, the same, or lower, in percentages that add up to 100",
      ["21%", "43%", "36%", "Rating higher · 3", "The same · 6", "Rating lower · 5"].every(t => g.one.includes(t)), show(g.one));
    check("its scores show one decimal, under my five scoring criteria", g.one.includes("Highest rubric score, 4.0: 8 books") && g.one.includes("MY FIVE SCORING CRITERIA"), show(g.one));
    check("When gut and rubric disagree shows the books furthest above and below, with how far",
      g.two.includes("When gut and rubric disagree") && g.two.includes("Where my overall ratings and rubric scores differed most") && g.two.includes("GUT ABOVE RUBRIC") && g.two.includes("+1.0") && g.two.includes("GUT BELOW RUBRIC") && g.two.includes("\u22121.0"), show(g.two));
    check("two tied books are shown side by side, each with both scores, labeled, to one decimal", g.two.includes("Above Book 1") && g.two.includes("Above Book 2") && g.two.filter(t => t === "Rating 5.0 · Rubric 4.0").length === 2, show(g.two));
    check("five tied books are a row of covers, counted", g.two.some(t => /^5 books tied, each 1\.0 below/.test(t)), show(g.two));
    g = await gvr(0, 0, [["Close Call", 4, 3.96], ["Far Off", 5, 3.96], ["Not Quite", 5, 4.04]]);
    check("“the same” is exact: a 4 against 3.96 is rated above, not the same, though both show as 4.0", g.one.includes("Rating higher · 4") && g.one.includes("The same · 6"), show(g.one));
    check("a tie is exact: 1.04 and 0.96 off both show as 1.0, but only the further one is shown", g.two.includes("Far Off") && !g.two.includes("Not Quite") && g.two.includes("My rating: 5.0") && g.two.includes("Rubric score: 4.0"), show(g.two));
    g = await gvr(8, 3);
    check("eight tied books are counted in words", g.two.join(" ").includes("8 books tied, each rated 1.0 above its rubric score."), show(g.two));
    g = await gvr(1, 0);
    check("one book is shown large with my rating and its rubric score", g.two.includes("My rating: 5.0") && g.two.includes("Rubric score: 4.0") && g.two.includes("Ann Hale"), show(g.two));
    check("a side with no book half a point off says so", g.two.join(" ").includes("No book's overall rating was half a point or more below its rubric score."), show(g.two));
    g = await gvr(0, 0);
    check("with no book half a point off either way, When gut and rubric disagree isn't offered", !g.two.length || !g.two.includes("GUT ABOVE RUBRIC"), show(g.two));
    g = await gvr(2, 5, [], JSON.stringify({ order: ["year", "top", "matrix", "themes", "months", "shelf"], off: [] }));
    const gm = g.li.findIndex(t => t.startsWith("Gut vs. rubric"));
    check("in a saved list, When gut and rubric disagree joins right after Gut vs. rubric", g.li[gm + 1].startsWith("When gut and rubric disagree"), show(g.li));
    await ctxG.close();
  }

  // PNG sizes inside a stored ZIP, read from each file's header
  const zipPngSizes = buf => {
    const out = [];
    for (let i = 0; i + 30 < buf.length; ) {
      if (buf.readUInt32LE(i) !== 0x04034b50) break;
      const n = buf.readUInt32LE(i + 18), nl = buf.readUInt16LE(i + 26), xl = buf.readUInt16LE(i + 28), d = i + 30 + nl + xl;
      out.push(`${buf.readUInt32BE(d + 16)}×${buf.readUInt32BE(d + 20)}`);
      i = d + n;
    }
    return out;
  };
  console.log("\nExports keep the choices they started with");
  const HE = ["Title", "Author", "Status", "Genre", "Rating", "Format", "Page count", "Start date", "End date", "Tags", "Cover URL"];
  const FE = csv([HE, ...Array.from({ length: 6 }, (_, i) => [`E Book ${i + 1}`, "Hale, Ann", "Finished", i % 2 ? "Fantasy" : "Literary", 4, "Print", 200 + i, "2025-11-01", `2025-11-${String(i + 2).padStart(2, "0")}`, "found family, grief", `https://slow.example/cover-${i}.jpg`])]);
  const ctxE = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  p = await ctxE.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  // covers answer slowly (then fail), so an export is still running when the dialog changes
  await p.route(/^https?:\/\//, async r => { if (/slow\.example/.test(r.request().url())) await new Promise(res => setTimeout(res, 700)); r.abort(); });
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FE) });
  await p.waitForTimeout(700);
  await month(p, "2025-nov");
  await p.click("#share-open");
  await p.waitForFunction(() => !document.querySelector("#share-dl").disabled, null, { timeout: 30000 }); await p.waitForTimeout(200);
  const zipDone = p.waitForEvent("download", { timeout: 60000 });
  // the change comes in the same moment the ZIP starts, before any image is drawn
  await p.evaluate(() => { document.querySelector("#share-zip").click(); document.querySelector("input[name=sres][value='2']").click(); });
  await p.fill("#s-handle", "@changed");
  const zd = await zipDone;
  const sizes = zipPngSizes(require("fs").readFileSync(await zd.path()));
  check("changing resolution and handle while a ZIP is made leaves it as it started: every image Standard", sizes.length === 2 && sizes.every(x => x === "1080×1350"), show(sizes));
  // like the other buttons, it's off while the preview redraws for the new handle, then back on
  await p.waitForFunction(() => !document.querySelector("#share-dl").disabled, null, { timeout: 30000 });
  check("and the ZIP button wasn't turned back on while it ran, nor left off after", !(await p.$eval("#share-zip", b => b.disabled)), "");
  const zip2 = p.waitForEvent("download", { timeout: 60000 });
  await p.click("#share-zip");
  const sizes2 = zipPngSizes(require("fs").readFileSync(await (await zip2).path()));
  check("the next ZIP uses the new choice: every image Double", sizes2.length === 2 && sizes2.every(x => x === "2160×2700"), show(sizes2));
  // Share all, made while the choice changes, isn't offered as the set
  await p.evaluate(() => { const b = document.querySelector("#share-native"); b.hidden = false; });
  // the change comes in the same moment the images start being made
  await p.evaluate(() => { document.querySelector("#share-native").click(); document.querySelector("input[name=sres][value='1']").click(); });
  await p.waitForTimeout(3000); await shareReady(p);
  check("Share all made while the resolution changed isn't offered as the set: the button asks to make them again", (await p.$eval("#share-native", b => b.textContent)) === "Share all…" && !/ready/.test(await shareStatus(p)), (await shareStatus(p)) + " / " + (await p.$eval("#share-native", b => b.textContent)));
  await p.$eval("#share-native", b => b.click());
  await p.waitForFunction(() => /ready/.test(document.querySelector("#share-status").textContent), null, { timeout: 60000 });
  check("tapped again, it makes them as they are now", /^2 images ready/.test(await shareStatus(p)) && (await p.$eval("#share-native", b => b.textContent)) === "Share 2 images", await shareStatus(p));
  await ctxE.close();

  console.log("\nChoices hold for the visit when the browser won't save them");
  const ctxB = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxB.addInitScript(() => {
    Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); };
  });
  p = await ctxB.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(MIXED) });
  await p.waitForTimeout(700);
  await month(p, "2025-jan");
  await openMonthShare(p);
  await p.$eval("input[name=sres][value='2']", i => i.click()); await shareReady(p);
  check("with storage refusing every save, choosing Double still makes a Double image", (await canvasSize(p, "#share-canvas")) === "2160×2700" && (await resChoice(p, "sres")) === "2", await canvasSize(p, "#share-canvas"));
  await p.$eval("#s-credit", i => i.click()); await shareReady(p);
  check("and changing the credit doesn't undo it", (await canvasSize(p, "#share-canvas")) === "2160×2700", await canvasSize(p, "#share-canvas"));
  await closeShare(p);
  await p.evaluate(() => document.querySelector("button.book").click()); await p.waitForTimeout(300);
  await p.click("#bookm-card"); await cardReady(p);
  check("a book card opened later in the visit is Double too", (await resChoice(p, "cres")) === "2" && (await canvasSize(p, "#card-canvas")).startsWith("2160×"), await canvasSize(p, "#card-canvas"));
  await ctxB.close();

  console.log("\nLong-form card sets: small thumbnails, and saving only once every card is ready");
  const para = k => `Paragraph ${k}. ` + "The river kept its own counsel, and the town learned to listen to it in the long evenings after the floods. ".repeat(6);
  const FL = csv([["Title", "Author", "Status", "Start date", "End date", "Rating", "Freeform thoughts"],
    ["Long Review", "Hale, Ann", "Finished", "2025-03-01", "2025-03-09", 4, [1, 2, 3, 4, 5, 6].map(para).join("\n\n")],
    ["No Words", "Hale, Ann", "Finished", "2025-03-10", "2025-03-12", 4, ""]]);
  const ctxL = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  p = await ctxL.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FL) });
  await p.waitForTimeout(700);
  await openBookCard(p, "Long Review");
  await p.$eval("input[name=clayout][value=long]", i => i.click()); await cardReady(p);
  const setReady = () => p.waitForFunction(() => !document.querySelector("#card-zip").disabled, null, { timeout: 60000 });
  await setReady();
  const thumbs = await p.$$eval("#card-thumbs img", is => is.map(i => i.naturalWidth));
  check("a Long-form set shows a thumbnail for each card, drawn small (160 px wide)", thumbs.length >= 3 && thumbs.every(w => w === 160), show(thumbs));
  // a change, then ZIP at once: it waits for the whole set instead of doing nothing
  await p.$eval("input[name=cres][value='2']", i => i.click());
  await p.waitForTimeout(50);
  check("right after a change, Download all (ZIP) waits until every card is ready", await p.$eval("#card-zip", b => b.disabled), "enabled too early");
  await setReady();
  const lz = p.waitForEvent("download", { timeout: 60000 });
  await p.click("#card-zip");
  const lsz = zipPngSizes(require("fs").readFileSync(await (await lz).path()));
  check("then the ZIP has every card, at Double", lsz.length === thumbs.length && lsz.every(x => x === "2160×2700"), show(lsz));
  // a PNG that can't be made: said, and nothing half-made is offered; the next change tries again
  await p.evaluate(() => { window.__toBlob = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (cb) { cb(null); }; });
  await p.$eval("input[name=clook][value=dark]", i => i.click());
  await p.waitForFunction(() => /Couldn’t get the set ready/.test(document.querySelector("#card-status").textContent), null, { timeout: 30000 });
  check("when a card's PNG can't be made, the dialog says so and the set can't be zipped or shared", (await p.$eval("#card-zip", b => b.disabled)) && (await p.$eval("#card-native", b => b.disabled)), await p.$eval("#card-status", e => e.textContent));
  await p.evaluate(() => { HTMLCanvasElement.prototype.toBlob = window.__toBlob; });
  await p.$eval("input[name=clook][value=light]", i => i.click()); await cardReady(p);
  await setReady();
  check("and once PNGs can be made again, the next change gets the set ready", !(await p.$eval("#card-zip", b => b.disabled)) && !/Couldn’t/.test(await p.$eval("#card-status", e => e.textContent)), await p.$eval("#card-status", e => e.textContent));
  await p.$eval("input[name=cres][value='1']", i => i.click()); await cardReady(p);
  // Long-form with no text: one card, made and ready to save (it used to stay on "Making the card…")
  const oneCard = async what => {
    check(`${what}: Long-form makes one card`, /With no text to share, Long-form is one card/.test(await p.$eval("#card-status", e => e.textContent)), await p.$eval("#card-status", e => e.textContent));
    check(`${what}: and it can be saved`, !(await p.$eval("#card-dl", b => b.disabled)) && (await p.$eval("#card-thumbs", t => t.hidden)));
  };
  await p.$eval("input[name=cwords][value=none]", i => i.click()); await cardReady(p);
  check("with the text set to None, a card the page put in Long-form goes to Cover feature", (await p.$eval("input[name=clayout]:checked", i => i.value)) === "feature");
  await p.$eval("input[name=clayout][value=long]", i => i.click()); await cardReady(p);
  await oneCard("Text to share set to None");
  await openBookCard(p, "No Words");
  await p.$eval("input[name=clayout][value=long]", i => i.click()); await cardReady(p);
  await oneCard("a book with no Freeform thoughts");
  await ctxL.close();

  console.log("\nThe whole shelf: full images of 48, then the rest");
  const FW = csv([["Title", "Author", "Status", "Start date", "End date"], ...Array.from({ length: 61 }, (_, i) => [`Shelf Book ${i + 1}`, "Hale, Ann", "Finished", "2025-01-01", `2025-${String(1 + (i % 12)).padStart(2, "0")}-10`])]);
  const ctxW = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxW.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxW.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FW) });
  await p.waitForTimeout(700);
  await p.click("#wrap-open"); await shareReady(p);
  const subs = [];
  for (const k of [0, 1]) {
    await p.evaluate(() => (window.__texts = []));
    await p.$$eval("#w-list li", ls => [...ls].find(l => /whole shelf/.test(l.textContent)).querySelector(".nm").click()); await shareReady(p);
    if (k) { await p.evaluate(() => (window.__texts = [])); await p.click("#w-next"); await shareReady(p); }
    subs.push((await p.evaluate(() => window.__texts.slice())).find(t => /^Books \d/.test(t)));
  }
  check("61 books are shared out evenly by rows of eight: 32, then 29", show(subs) === show(["Books 1–32 of 61", "Books 33–61 of 61"]), show(subs));
  await ctxW.close();

  console.log("\nFilters named on images the way a person would say them");
  const HF = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Author gender", "Publisher", "Narrator", "Series", "Series #", "Tags"];
  const FF = csv([HF,
    ["Kept Book", "Hale, Ann", "Finished", "2025-11-01", "2025-11-05", "Fantasy", 4, "Female", "Seven Seas", "Steven Pacey", "Roads", 1, "found family"],
    ["Other Book", "Roe, Sam", "Finished", "2025-11-06", "2025-11-09", "Horror", 3, "Male", "Tor", "", "", "", "grief"],
    ["Third Book", "Ash, Jo", "Finished", "2025-11-10", "2025-11-12", "Horror", 3, "Nonbinary", "Tor", "", "", "", ""],
    ["Fourth Book", "Ash, Jo", "Finished", "2025-11-13", "2025-11-15", "Horror", 3, "Multiple authors", "Tor", "", "", "", ""],
    ["Fifth Book", "Ash, Jo", "Finished", "2025-11-16", "2025-11-18", "Horror", 3, "Non-binary", "Tor", "", "", "", ""],
    ["Sixth Book", "Ash, Jo", "Finished", "2025-11-19", "2025-11-21", "Horror", 3, "Two-Spirit", "Tor", "", "", "", ""]]);
  const ctxF = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxF.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxF.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(FF) });
  await p.waitForTimeout(700);
  for (const [f, want] of [["gender", "BY WOMEN"], ["publisher", "PUBLISHED BY SEVEN SEAS"], ["narrator", "NARRATED BY STEVEN PACEY"], ["author", "BY ANN HALE"], ["series", "ROADS SERIES"], ["tag", "“FOUND FAMILY”"]]) {
    if (f === "gender") await p.click('#main [data-f="gender"][data-v="Female"]'); // in the author gender chart's key
    else {
      await p.click(".finder-in"); await p.keyboard.type("Kept Book"); await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
      await p.$eval(`#bookm [data-f="${f}"]`, b => b.click()); // some sit in a folded section
    }
    await p.waitForTimeout(400);
    await p.evaluate(() => (window.__texts = []));
    await p.click("#wrap-open"); await shareReady(p);
    const k = (await p.evaluate(() => window.__texts.slice())).find(t => /^MY YEAR IN BOOKS/.test(t));
    check(`filtered by ${f}, the images say “${want}”`, k === `MY YEAR IN BOOKS · ${want}`, k);
    await closeShare(p);
    await clearFilter(p);
    await p.waitForTimeout(300);
  }
  // every Author gender in the template's list, and two typed in, as the single image's stats line writes them (in their own capitals)
  for (const [v, want] of [["Female", "By women"], ["Male", "By men"], ["Nonbinary", "By nonbinary authors"], ["Multiple authors", "By multiple authors"], ["Non-binary", "By non-binary authors"], ["Two-Spirit", "By Two-Spirit authors"]]) {
    await p.click(`#main [data-f="gender"][data-v="${v}"]`); await p.waitForTimeout(400);
    await p.click("#wrap-open"); await shareReady(p);
    await p.evaluate(() => (window.__texts = []));
    await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
    const line = (await p.evaluate(() => window.__texts.slice())).find(t => /^By /.test(t)) || "";
    check(`Author gender “${v}” is named “${want}”`, line.startsWith(`${want}  ·`), line);
    await p.$eval("input[name=smode][value=wrapped]", i => i.click()); await shareReady(p);
    await closeShare(p);
    await clearFilter(p);
    await p.waitForTimeout(300);
  }
  await ctxF.close();

  console.log("\nThe sample books");
  p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.click("#try-sample");
  await p.waitForTimeout(700);
  check("nothing about manga or comics appears", !/manga|comics|vols?\./i.test(await p.$eval("#main", e => e.innerText)), "");
  await p.context().close();

  console.log("\nWhich year and month a book counts in");
  const HY = ["Title", "Author", "Status", "Start date", "End date", "Month read", "Year read", "Rating"];
  p = await open(csv([HY,
    ["Late December", "Hale, Ann", "Finished", "2025-12-20", "2026-01-03", "December", "", 4],
    ["Early January", "Okoro, Bea", "Finished", "2026-01-04", "2026-01-10", "", "", 4],
    ["Month And Year", "Lind, Mo", "Finished", "", "", "November", "2025", 4],
    ["Month Only", "Roe, Sam", "Finished", "", "", "November", "", 4]]));
  const onShelf = async (p, view) => { await month(p, view); return [...new Set(await p.$$eval("#main button.book", bs => bs.map(b => b.getAttribute("aria-label").split(" by ")[0])))].sort(); };
  check("finished in early January with Month read December, a book counts in December of the year before", show(await onShelf(p, "2025-dec")) === show(["Late December"]), show(await onShelf(p, "2025-dec")));
  check("and not in January", show(await onShelf(p, "2026-jan")) === show(["Early January"]) && show(await onShelf(p, "2026-year")) === show(["Early January"]), show(await onShelf(p, "2026-year")));
  check("Month read with a Year read and no dates counts in that month", show(await onShelf(p, "2025-nov")) === show(["Month And Year"]), show(await onShelf(p, "2025-nov")));
  check("a Month read with no year counts in no year", show(await onShelf(p, "2025-year")) === show(["Late December", "Month And Year"]), show(await onShelf(p, "2025-year")));
  const report = p => p.$eval(".filterbar.report", e => e.innerText).catch(() => "");
  check("and Check your sheet says so", /1 book isn't in any year/.test(await report(p)), await report(p));
  await p.evaluate(() => [...document.querySelectorAll(".filterbar.report .btn")].find(b => b.textContent === "Show which").click()); await p.waitForTimeout(300);
  check("naming the book", /Month Only/.test(await report(p)), await report(p));
  await p.context().close();

  console.log("\nA title like a volume, but no Series");
  // The same rule as the template's Checks tab (_ChecksData GM and GN): Vol., Volume, Book, or # just before 1 to 3 digits.
  const VOLUMES = ["Heaven Official's Blessing Vol. 2", "Spy x Family, Vol. 3", "Berserk Volume 4", "The Way of Kings (Book 1)", "Mistborn: Book 2", "Wayward Souls #5", "The Untamed Vol.1", "Vol 6: Ashes", "Prequel Book 0.5", "VOLUME 10", "Saga [Vol. 12]", "Hollow Crown—Book 3", "The Wheel of Osheim (The Red Queen's War Book 3)", "Collection Vol. 2 & 3", "Grand Line, Vol. 105", "The Book Thief Book 2", "Night Watch  Book   4", "The Volume 0"];
  const NOT_VOLUMES = ["Dune Part 2", "1984", "Catch-22", "Book of Night", "2001: A Space Odyssey", "The Book Thief", "The Notebook 3", "The Best Book 2026", "Volume Control", "Bookshop 3", "Book II", "C# 10 in a Nutshell", "Bk. 3", "No. 4", "Tower Nine 1", "E-book 2", "Volumes 1-3", "Vol. 1000", "Facebook 2.0"];
  const HV = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Series", "Series #"];
  const vrow = (t, series = "", n = "") => [t, "Hale, Ann", "Finished", "2025-03-01", "2025-03-02", 4, series, n];
  p = await open(csv([HV, ...VOLUMES.map(t => vrow(t)), ...NOT_VOLUMES.map(t => vrow(t)), vrow("Moon Courier Vol. 4", "Moon Courier", 4), ["Still Going Vol. 2", "Hale, Ann", "Reading", "2025-03-03", "", "", "", ""]]));
  check("Check your sheet counts the books with a title like a volume and no Series, being read or finished", new RegExp(`${VOLUMES.length + 1} books have titles like a volume, but no Series`).test(await report(p)), await report(p));
  await p.evaluate(() => [...document.querySelectorAll(".filterbar.report .btn")].find(b => b.textContent === "Show which").click()); await p.waitForTimeout(300);
  const listed = await p.$$eval(".filterbar.report .report-list p", ps => { const q = ps.find(x => /like a volume/.test(x.textContent)); return q ? [...q.nextElementSibling.querySelectorAll("li")].map(l => l.textContent) : []; });
  check("and lists exactly those books", show(listed.slice().sort()) === show([...VOLUMES, "Still Going Vol. 2"].sort()), show(listed));
  check("a book with its Series filled in isn't listed", !listed.includes("Moon Courier Vol. 4"), show(listed));
  await p.context().close();
  p = await open(csv([HV.slice(0, 6), ...VOLUMES.slice(0, 3).map(t => vrow(t).slice(0, 6))]));
  check("a sheet with no Series column gets no such line", !/like a volume/.test(await report(p)), await report(p));
  await p.context().close();

  console.log("\nShort titles: whole up to 40 characters, keep a volume, and aren't cut to a letter");
  // The short title (grids, charts, images): whole up to 40 characters; past that, the title before its subtitle,
  // with a volume at the end kept, and never one or two characters.
  const SHORT = [
    ["7th Time Loop: The Villainess Enjoys a Carefree Life Married to her Worst Enemy!, Vol 2", "7th Time Loop, Vol 2"],
    ["D: Heavy Water", "D: Heavy Water"],
    ["Mistborn: The Final Empire of the Lord Ruler", "Mistborn"],
    ["Furious Minds: The Making of the MAGA New Right", "Furious Minds"],
    ["Elantris: A Long Tale of the Fallen City (Book 1)", "Elantris (Book 1)"],
    ["Annual: The Year's Best Science Fiction, Book 1984", "Annual"],
    ["Dune: The Second Half of a Very Long Story, Part 2", "Dune"],
    ["D: A Novel of the Long War Between Two Families", "D: A Novel of the Long War Between Two Families"],
    ["Firebrand: Vol. 3", "Firebrand: Vol. 3"],
    ["The Cloud Road: A Thousand Miles, Vol. 2", "The Cloud Road: A Thousand Miles, Vol. 2"],
    ["The Guy She Was Interested In Wasn't a Guy at All, Vol. 1", "The Guy She Was Interested In Wasn't a Guy at All, Vol. 1"],
    ["The Guy She Was Interested In Wasn't a Guy at All, Not Even a Little, Vol. 2", "The Guy She Was Interested In Wasn't a Guy at All, Not Even a Little, Vol. 2"]];
  const ctxT = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxT.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxT.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([["Title", "Author", "Status", "Start date", "End date", "Rating"],
    ...SHORT.map(([t], i) => [t, "Arai, Sumiko", "Finished", "2025-12-01", `2025-12-${String(i + 2).padStart(2, "0")}`, 4])])) });
  await p.waitForTimeout(700);
  await month(p, "2025-dec");
  const shortTiles = await p.$$eval("button.book", bs => bs.map(b => b.getAttribute("aria-label").replace(/ by (Arai, Sumiko|Sumiko Arai).*$/, "")));
  for (const [t, want] of SHORT.slice(0, 10)) check(`“${t}” is “${want}”`, shortTiles.includes(want), show(shortTiles));
  await p.evaluate(() => (window.__texts = []));
  await p.click("#share-open"); await shareReady(p);
  const shelfText = await p.evaluate(() => window.__texts.slice());
  const cutEnds = shelfText.filter(x => /…/.test(x));
  check("on the month image, a title cut at three lines keeps its volume", cutEnds.some(x => /…, Vol\. 1$/.test(x)) && cutEnds.some(x => /…, Vol\. 2$/.test(x)), show(cutEnds));
  check("and a long title without a volume is still cut at the end", cutEnds.filter(x => /…$/.test(x)).length === 1 && cutEnds.some(x => /Between Two…$/.test(x)), show(cutEnds));
  await ctxT.close();

  console.log("\nStacking volumes of a series on a month's covers");
  {
    const HSt = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Series", "Series #", "Form", "Page count"];
    const row = (t, a, end, r, se = "", n = "", f = "Prose") => [t, a, "Finished", end, end, r, se, n, f, 200];
    const ST = [
      row("Solo A", "Ash, Al", "2025-11-01", 5), row("Solo B", "Bo, Bea", "2025-11-02", 4.5), row("Solo C", "Cy, Cal", "2025-11-03", 3),
      row("Lamp 1", "Minase, Aya", "2025-11-03", 4, "Lantern Keeper", 1, "Manga"),
      row("Lamp 3", "Minase, Aya", "2025-11-21", 5, "Lantern Keeper", 3, "Manga"),
      row("Lamp 2", "Minase, Aya", "2025-11-09", 4.5, "Lantern Keeper", 2, "Manga"),
      row("Tide 1", "Osei, R. K.", "2025-11-06", 4, "The Tidewright", 1, "Graphic novel"),
      row("Tide 2", "Okon, Lu", "2025-11-17", 4, "the tidewright", 2, "Graphic novel"),
      row("Mist 1", "Sanderson, Brandon", "2025-11-04", 4, "Mistborn", 1),
      row("Mist 2", "Sanderson, Brandon", "2025-11-24", 4.5, "Mistborn", 2),
      ...[3.5, 4, 5, 4, 4.5].map((r, i) => row(`Harbor ${i + 1}`, "Tanabe, Rei", `2025-11-${10 + i}`, r, "Harbor of Ash", i + 1, "Manga")),
      row("Harbor 2 again", "Tanabe, Rei", "2025-11-28", 4, "Harbor of Ash", 2, "Manga")];
    const ctxSt = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxSt.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    });
    p = await ctxSt.newPage();
    p.on("pageerror", e => check("no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + HTML);
    await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HSt, ...ST])) });
    await p.waitForTimeout(700);
    const boxes = () => p.$$eval("#s-pop-opts label[id^=s-stack]", ls => ls.map(l => `${l.querySelector("input").checked ? "on" : "off"}: ${l.textContent}`));
    const texts = () => p.evaluate(() => window.__texts.slice());
    const redraw = async sel => { await p.evaluate(() => (window.__texts = [])); await p.$eval(sel, i => i.click()); await shareReady(p); return texts(); };
    await month(p, "2025-nov");
    await openMonthShare(p);
    check("the dialog offers stacking manga and comics, on, and other series, off", show(await boxes()) === show(["on: Stack manga and comics volumes in the same series", "off: Stack other books in the same series"]), show(await boxes()));
    // a volume's title is on its title card; with its own place, under its cover too
    const times = (st, t) => st.filter(x => x === t).length;
    let st = await redraw("#s-titles"); st = await redraw("#s-titles"); // drawn again, with titles
    check("a series' volumes take one place: its name, the volumes read, and how many books", st.includes("Lantern Keeper") && st.includes("Vols. 1–3") && st.includes("×3") && times(st, "Lamp 1") === 1 && times(st, "Lamp 2") === 1, show(st));
    check("the last finished volume is in front (Vol. 3, finished last, though listed second)", st.indexOf("Lamp 1") < st.indexOf("Lamp 2") && st.indexOf("Lamp 2") < st.indexOf("Lamp 3"), show(st));
    check("different ratings are shown each, in volume order", st.includes("4 · 4.5 · 5"), show(st));
    check("the same rating throughout is shown as diamonds, and the series is named however most of it is written", st.includes("The Tidewright") && st.includes("Vols. 1–2") && st.includes("×2") && !st.some(t => /^4 · 4$/.test(t)), show(st));
    check("a reread is in the stack and counted, its volume listed once; more than four ratings show as a range", st.includes("×6") && st.includes("Vols. 1–5") && st.includes("3.5–5") && !st.includes("Harbor 1"), show(st));
    check("a series of novels isn't stacked unless the reader asks", times(st, "Mist 1") === 2 && times(st, "Mist 2") === 2 && !st.includes("Books 1–2"), show(st));
    check("every book still counts in the stats line", st.some(t => /^16 books/.test(t)), show(st.filter(t => /books/.test(t))));
    check("rank numbers are off while there's a stack", await p.$eval("#s-ranks", i => i.disabled), "enabled");
    check("and the note says what stacking did", /11 books are in 3 stacks, so 16 books take 8 places\. The count still says 16 books\./.test(await shareStatus(p)), await shareStatus(p));
    await p.evaluate(() => (window.__texts = []));
    await p.$eval("#s-ranks", i => { i.disabled = false; i.click(); }); await shareReady(p);
    check("with rank numbers ticked, the note says why there are none", /Rank numbers are off while volumes are stacked/.test(await shareStatus(p)) && !(await texts()).includes("1"), await shareStatus(p));
    st = await redraw("#s-stack-o");
    check("stacking other series puts Mistborn in one place too", st.includes("Mistborn") && st.includes("Books 1–2") && times(st, "Mist 1") === 1, show(st));
    check("and the choice is remembered", (await p.evaluate(() => localStorage.getItem("wrapup:stack"))) === '{"comics":true,"other":true}', await p.evaluate(() => localStorage.getItem("wrapup:stack")));
    await p.$eval("#s-stack-o", i => i.click()); await shareReady(p);
    st = await redraw("#s-stack-c");
    check("with stacking off, every volume has its own place, and rank numbers are back", times(st, "Lamp 1") === 2 && st.includes("Harbor 1") && !st.some(t => /^×\d/.test(t)) && !(await p.$eval("#s-ranks", i => i.disabled)) && st.includes("1"), show(st));
    await p.$eval("#s-stack-c", i => i.click()); await shareReady(p);
    await closeShare(p);
    await p.evaluate(() => (window.__texts = []));
    await p.click("#share-open"); await shareReady(p);
    await p.$eval("input[name=smode][value=wrapped]", i => i.click()); await shareReady(p);
    await p.evaluate(() => (window.__texts = []));
    await p.$$eval("#w-list li", ls => ls[0].querySelector(".nm").click()); await shareReady(p);
    st = await texts();
    check("My Month in Books' shelf stacks the same way", st.includes("Lantern Keeper") && st.includes("Vols. 1–3") && st.includes("×3") && st.includes("4 · 4.5 · 5") && st.includes("×6") && times(st, "Lamp 1") === 1 && !st.includes("Harbor 1"), show(st));
    check("and its notes say which series are stacked", /Stacked: Harbor of Ash \(6\), Lantern Keeper \(3\), and The Tidewright \(2\)\. .*Every book still counts\./.test(await p.$eval("#w-basis", e => e.textContent)), await p.$eval("#w-basis", e => e.textContent));
    await closeShare(p);
    await month(p, "2025-year");
    await p.click("#wrap-open"); await shareReady(p);
    check("the year offers the same stacking choices, as last left", show(await boxes()) === show(["on: Stack manga and comics volumes in the same series", "off: Stack other books in the same series"]), show(await boxes()));
    await closeShare(p);

    // the year's most-read series, when three series share it, and when four do
    const tri = n => ["Alder", "Birch", "Cedar", "Dogwood"].slice(0, n).flatMap((se, k) => [1, 2, 3].map(i => row(`${se} ${i}`, `Writer${k}, A`, `2025-0${k + 1}-1${i}`, 4, se, i)));
    for (const [n, want] of [[3, true], [4, false]]) {
      await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HSt, ...tri(n), [...row("Long One", "Lo, Ng", "2025-06-01", 4).slice(0, 9), 900], row("Short One", "Sh, Ort", "2025-06-02", 4)])) });
      await p.waitForTimeout(700);
      await month(p, "2025-year");
      await p.click("#wrap-open"); await shareReady(p);
      const k = await p.$$eval("#w-list li", ls => ls.findIndex(l => l.querySelector(".nm").textContent.trim().startsWith("Standouts")));
      if (!(await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").checked, k))) { await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector("input").click(), k); await shareReady(p); }
      await p.evaluate(() => (window.__texts = []));
      await p.$$eval("#w-list li", (ls, k) => ls[k].querySelector(".nm").click(), k); await shareReady(p);
      st = await texts();
      if (want) check("three series tied for most-read are all named, in the order begun, each as a small stack", st.includes("MOST-READ SERIES") && st.some(t => /^Alder, Birch, and/.test(t)) && st.join(" ").includes("3 books each this year") && st.filter(t => t === "×3").length === 3, show(st));
      else {
        // the longest read is then the only standout, too few for the image, so it isn't in the set
        const pos = await p.$eval("#w-pos", e => e.textContent);
        check("four tied, and the spot is left out", !st.includes("MOST-READ SERIES") && !/Standouts/.test(pos), pos + show(st));
      }
      await closeShare(p);
    }
    await ctxSt.close();
  }

  console.log("\nStacking in My Year in Books, and a cover in front");
  {
    const HC = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Series", "Series #", "Form", "Page count", "Cover URL"];
    const r = (t, end, rt, se = "", n = "", f = "Prose", cover = "") => [t, `${t.split(" ")[0]}, Al`, "Finished", end, end, rt, se, n, f, 200, cover];
    const YS = [
      r("Moon 1", "2025-02-01", 3, "Moon Courier", 1, "Manga"), r("Moon 2", "2025-03-01", 5, "Moon Courier", 2, "Manga"),
      r("Moon 3", "2025-04-01", 5, "Moon Courier", 3, "Manga"), r("Moon 4", "2025-05-01", 4, "Moon Courier", 4, "Manga"),
      ...["A", "B", "C", "D"].map((x, i) => r(`Five ${x}`, `2025-01-0${i + 1}`, 5)),
      ...["E", "F", "G", "H", "I"].map((x, i) => r(`Half ${x}`, `2025-07-0${i + 1}`, 4.5)),
      ...["J", "K"].map((x, i) => r(`Four ${x}`, `2025-08-0${i + 1}`, 4)),
      r("Lamp 1", "2025-06-03", 4, "Lantern Keeper", 1, "Manga", "https://covers.test/lamp1.png"),
      r("Lamp 2", "2025-06-09", 4, "Lantern Keeper", 2, "Manga"), r("Lamp 3", "2025-06-21", 4, "Lantern Keeper", 3, "Manga")];
    const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACgAAAA8CAIAAACb22+3AAAAUElEQVR4Xu3QQQ3AMAzAwK5owh/FYE0jcfn4CFjy886cDXcj+ivMtJppNdNqptVMq5lWM61mWs20mmk102qm1UyrmVYzrWZazbSaaTWztvoDxycBkF3QyJYAAAAASUVORK5CYII=", "base64");
    const ctxY = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxY.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    });
    p = await ctxY.newPage();
    p.on("pageerror", e => check("no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, rt => (rt.request().url().startsWith("https://covers.test/") ? rt.fulfill({ status: 200, contentType: "image/png", headers: { "Access-Control-Allow-Origin": "*" }, body: PNG }) : rt.abort()));
    await p.goto("file://" + HTML);
    await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HC, ...YS])) });
    await p.waitForTimeout(700);
    const texts = () => p.evaluate(() => window.__texts.slice());
    const fresh = () => p.evaluate(() => (window.__texts = []));
    const times = (st, t) => st.filter(x => x === t).length;
    await month(p, "2025-jun");
    await openMonthShare(p);
    await p.$eval("#s-titles", i => i.click()); await shareReady(p); await fresh(); await p.$eval("#s-titles", i => i.click()); await shareReady(p);
    let st = await texts();
    check("a stack puts the one volume with a cover in front, though it was read first", st.includes("×3") && times(st, "Lamp 2") === 1 && times(st, "Lamp 3") === 1 && !st.includes("Lamp 1") && /take 1 place\. /.test(await shareStatus(p)), show(st) + " | " + (await shareStatus(p)));
    await closeShare(p);
    await month(p, "2025-year");
    await p.click("#wrap-open"); await shareReady(p);
    await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
    await fresh(); await p.$eval("input[name=scount][value='10']", i => i.click()); await shareReady(p);
    st = await texts();
    check("the year's Top 10 is ten places, a stack being one", /2 books are in 1 stack, so 11 books take 10 places/.test(await shareStatus(p)) && st.some(t => /· TOP 10$/.test(t)), await shareStatus(p));
    check("and a stack in it holds only the volumes that made the cut", st.includes("Vols. 2–3") && st.includes("×2") && !st.includes("Moon 1") && !st.includes("Moon 4") && !st.includes("Four J"), show(st));
    await fresh(); await p.$eval("input[name=scount][value='0']", i => i.click()); await shareReady(p);
    st = await texts();
    check("All stacks every volume", st.includes("Vols. 1–4") && st.includes("×4") && st.includes("×3"), show(st));
    await p.$eval("input[name=smode][value=wrapped]", i => i.click()); await shareReady(p);
    const yShow = async name => { await fresh(); await p.$$eval("#w-list li", (ls, n) => [...ls].find(l => l.querySelector(".nm").textContent.trim().startsWith(n)).querySelector(".nm").click(), name); await shareReady(p); return texts(); };
    st = await yShow("My five-star reads");
    check("My five-star reads stacks only the five-star volumes", st.includes("Moon Courier") && st.includes("Vols. 2–3") && st.includes("×2") && !st.includes("Moon 1") && !st.includes("Moon 4"), show(st));
    check("and its notes name the stack", /Stacked: Moon Courier \(2\)\./.test(await p.$eval("#w-basis", e => e.textContent)), await p.$eval("#w-basis", e => e.textContent));
    st = await yShow("The whole shelf");
    check("The whole shelf stacks every volume, and counts every book", st.includes("×4") && st.includes("×3") && st.some(t => /^All 18 books I finished in 2025$/.test(t)), show(st));
    await p.$eval("#s-stack-c", i => i.click()); await shareReady(p);
    st = await yShow("The whole shelf");
    check("with stacking off, every volume has its own place again", !st.some(t => /^×\d/.test(t)) && st.includes("Moon 1") && st.includes("Lamp 2") && !st.includes("Lamp 1"), show(st));
    await p.$eval("#s-stack-c", i => i.click()); await shareReady(p);
    await ctxY.close();
  }

  console.log("\nMonth by month: books, pages, and hours, and a year that isn't over");
  {
    const HM = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Series", "Series #", "Form", "Format", "Page count", "Audio length", "Listening speed"];
    const m = (t, end, form, fmt, pages, audio = "", speed = "") => [t, "Hale, Ann", "Finished", end, end, 4, "", "", form, fmt, pages, audio, speed];
    const MB = [
      m("Jan Book", "2025-01-10", "Prose", "Print", 300), m("Jan Listen", "2025-01-20", "Prose", "Audiobook", "", "10:00", "2x"),
      m("Feb Book", "2025-02-10", "Prose", "Ebook", 200), m("Feb Manga", "2025-02-12", "Manga", "Print", 180),
      m("Mar Book", "2025-03-10", "Prose", "Print", 400), m("Mar Manga", "2025-03-11", "Manga", "Print", 190),
      m("Apr Listen", "2025-04-02", "Prose", "Audiobook", "", "6:00", ""), m("Jun Book", "2025-06-03", "Prose", "Print", 250)];
    for (const [when, under] of [["2025-06-15T12:00:00", true], ["2026-01-05T12:00:00", false]]) {
      const ctxM = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctxM.addInitScript(() => {
        window.__texts = [];
        const f = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
      });
      p = await ctxM.newPage();
      await p.clock.setFixedTime(new Date(when));
      p.on("pageerror", e => check("no errors on the page", false, e.message));
      await p.route(/^https?:\/\//, r => r.abort());
      await p.goto("file://" + HTML);
      await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HM, ...MB])) });
      await p.waitForTimeout(700);
      await month(p, "2025-year");
      await p.click("#wrap-open"); await shareReady(p);
      const show1 = async name => { await p.evaluate(() => (window.__texts = [])); await p.$$eval("#w-list li", (ls, n) => [...ls].find(l => l.querySelector(".nm").textContent.trim().startsWith(n)).querySelector(".nm").click(), name); await shareReady(p); return p.evaluate(() => window.__texts.slice()); };
      let mt = await show1("Month by month");
      if (under) {
        check("on June 15, the period is January 1 to June 15", mt.includes("January 1 to June 15"), show(mt));
        check("each chart is headed with its total: books, pages (print and ebook), hours at the reader's speed", mt.some(t => /^BOOKS FINISHED · 8$/.test(t)) && mt.some(t => /^PAGES READ · 1,520$/.test(t)) && mt.some(t => /^HOURS LISTENED · 11$/.test(t)), show(mt));
        check("June is marked so far, and the months after it have no numbers", mt.includes("so far") && mt.includes("DEC") && times2(mt, "0") === 7, show(mt));
        check("manga and comics are shown apart, with a legend", mt.includes("Manga and comics") && mt.includes("Other books"), show(mt));
        await p.$eval("#w-copts input[type=checkbox]", i => i.click()); await shareReady(p);
        mt = await show1("Month by month");
        check("Count manga and comics with other books: one color, no legend", !mt.includes("Manga and comics") && mt.some(t => /^BOOKS FINISHED · 8$/.test(t)), show(mt));
        const yt = await show1("The year");
        check("the year card says how many so far", yt.includes("I've finished 8 books so far"), show(yt));
      } else {
        check("a year that's over runs January 1 to December 31, with nothing marked so far", mt.includes("January 1 to December 31") && !mt.includes("so far") && times2(mt, "0") === 25, show(mt));
        const yt = await show1("The year");
        check("and the year card says I finished", yt.includes("I finished 8 books"), show(yt));
      }
      await ctxM.close();
    }
  }

  console.log("\nThe year's six covers don't change with stacking");
  {
    const HC2 = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Series", "Series #"];
    // eighteen five-star books in reading order; "Book 09", "Book 10", and "Book 15" are one series, as are 01 and 04 in the second log
    const log = series => Array.from({ length: 18 }, (_, i) => {
      const t = `Book ${String(i + 1).padStart(2, "0")}`, d = `2025-${String(Math.floor(i / 2) + 1).padStart(2, "0")}-${i % 2 ? 20 : 5}`;
      const sr = series[i];
      return [t, `Writer${i}, A`, "Finished", d, d, 5, sr ? sr[0] : "", sr ? sr[1] : ""];
    });
    const ctxC = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctxC.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
    });
    p = await ctxC.newPage();
    p.on("pageerror", e => check("no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + HTML);
    const yearCovers = async () => {
      await p.evaluate(() => (window.__texts = []));
      await p.$$eval("#w-list li", ls => [...ls].find(l => l.querySelector(".nm").textContent.trim().startsWith("The year")).querySelector(".nm").click());
      await shareReady(p);
      return p.evaluate(() => window.__texts.filter(t => /^Book \d\d$/.test(t) || /^×\d$/.test(t)));
    };
    const load = async rows => {
      await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HC2, ...rows])) });
      await p.waitForTimeout(700);
      await month(p, "2025-year");
      await p.click("#wrap-open"); await shareReady(p);
    };
    await load(log({ 8: ["Terra", 1], 9: ["Terra", 2], 14: ["Terra", 3] }));
    const off = await yearCovers();
    await p.$eval("#s-stack-o", i => i.click()); await shareReady(p);
    const on = await yearCovers();
    const solo = xs => xs.filter(t => /^Book/.test(t) && !["Book 09", "Book 10", "Book 15"].includes(t));
    check("stacking other series changes no book on The year, only how a series book is drawn", show(solo(off)) === show(["Book 01", "Book 04", "Book 08", "Book 11", "Book 18"]) && show(solo(on)) === show(solo(off)) && off.includes("Book 15") && on.includes("×3"), show(off) + " → " + show(on));
    await closeShare(p);
    await load(log({ 0: ["Duo", 1], 3: ["Duo", 2] }));
    const duo = await yearCovers();
    check("two chosen books in one stack free a place, which goes to the book furthest from the others", duo.includes("×2") && show(duo.filter(t => /^Book/.test(t) && !["Book 01", "Book 04"].includes(t))) === show(["Book 05", "Book 08", "Book 11", "Book 15", "Book 18"]), show(duo));
    await p.$eval("#s-stack-o", i => i.click()); await shareReady(p);
    await ctxC.close();
  }

  console.log("\nBook cards: personal details");
  const HP = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Source", "How I found it", "Recommended by"];
  const ctxPD = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctxPD.addInitScript(() => {
    window.__texts = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  });
  p = await ctxPD.newPage();
  p.on("pageerror", e => check("no errors on the page", false, e.message));
  await p.route(/^https?:\/\//, r => r.abort());
  await p.goto("file://" + HTML);
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HP, ["Told By Friends", "Hale, Ann", "Finished", "2025-06-01", "2025-06-09", 4, "Riverside Library", "Book club", "Josh"]])) });
  await p.waitForTimeout(700);
  const personal = p => p.$$eval("#c-personal input", is => is.map(i => `${i.id}${i.checked ? " on" : ""}`));
  const cardTexts = () => p.evaluate(() => window.__texts.join(" | "));
  await p.evaluate(() => (window.__texts = []));
  await openBookCard(p, "Told By Friends");
  check("Source, How I found it, and Recommended by are offered, and all three start off", show(await personal(p)) === show(["c-p-source", "c-p-found", "c-p-rec"]), show(await personal(p)));
  check("and none of them is on the card", !/Riverside|Book club|Josh/.test(await cardTexts()), await cardTexts());
  await p.evaluate(() => (window.__texts = []));
  await p.$eval("#c-p-rec", i => i.click()); await cardReady(p);
  check("ticking Recommended by puts it on the card", /Josh/.test(await cardTexts()), await cardTexts());
  check("and it isn't saved with the card's choices", !/"rec"|Josh/.test(await p.evaluate(() => localStorage.getItem("wrapup:card-prefs") || "")), await p.evaluate(() => localStorage.getItem("wrapup:card-prefs")));
  await p.evaluate(() => (window.__texts = []));
  await openBookCard(p, "Told By Friends");
  check("opened again, all three are off again", show(await personal(p)) === show(["c-p-source", "c-p-found", "c-p-rec"]) && !/Josh/.test(await cardTexts()), show(await personal(p)));
  await ctxPD.close();

  console.log("\nReading the sheet: words with numbers and dates, books with no month, and other encodings");
  {
    const read = async (text, name = "log.csv") => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => r.abort());
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name, mimeType: "text/csv", buffer: Buffer.isBuffer(text) ? text : Buffer.from(text) });
      await pg.waitForTimeout(600);
      return pg;
    };
    const report = async pg => {
      await pg.evaluate(() => [...document.querySelectorAll(".report button")].find(b => b.textContent === "Show which")?.click());
      await pg.waitForTimeout(150);
      return pg.evaluate(() => (document.querySelector(".report")?.textContent || "").replace(/\s+/g, " "));
    };
    const bookSays = async (pg, title) => {
      await pg.evaluate(t => [...document.querySelectorAll("button.book")].find(b => b.getAttribute("aria-label").startsWith(t + " by ")).click(), title);
      await pg.waitForTimeout(120);
      const s = await pg.$eval("#bookm-body", e => e.textContent.replace(/\s+/g, " "));
      await pg.keyboard.press("Escape"); await pg.waitForTimeout(150);
      return s;
    };
    const rowsOf = pg => pg.$$eval(".mrow", rs => rs.map(r => `${r.querySelector(".mlabel b").textContent}: ${[...r.querySelectorAll(".book")].map(b => b.getAttribute("aria-label").split(" by ")[0]).join(", ")}`));

    // dates in words
    const D = (t, d) => [t, "Hale, Ann", "Finished", d, 4];
    let r = await read(csv([["Title", "Author", "Status", "End date", "Rating"], D("A", "5 March 2026"), D("B", "Mar 5th, 2026"), D("C", "Thursday, March 5, 2026"), D("D", "5-Mar-26"), D("E", "2026 March 5"), D("F", "March 2026"), D("G", "3/14/2026 0:00"), D("H", "30 February 2026"), D("I", "Spring 2026"), D("J", "Week 12"), D("K", "Mar-26"), D("L", "maybe 2026")]));
    let rows = await rowsOf(r), rep = await report(r);
    check("dates with the month in words count in that month, a month alone included", show(rows) === show(["Mar: A, B, C, D, E, F, G"]), show(rows));
    check("“30 February” is reported, not moved to March", /H \(End date “30 February 2026” isn't a real date\)/.test(rep), rep);
    check("“Spring 2026”, “Week 12”, “Mar-26”, and “maybe 2026” are reported, not guessed", ["I", "J", "K", "L"].every(x => new RegExp(`${x} \\(End date “[^”]+” isn't a date the page can read\\)`).test(rep)), rep);
    const monthOnly = await bookSays(r, "F"), dayToo = await bookSays(r, "B");
    check("a month in words has no day made up for it", !/2026/.test(monthOnly.replace(/My Year in Books.*/, "")) && /2026/.test(dayToo.replace(/My Year in Books.*/, "")), monthOnly);
    await r.context().close();

    // numbers with words
    const HN = ["Title", "Author", "Status", "End date", "Rating", "Format", "Page count", "Word count", "Audio length", "Listening speed", "Publication year"];
    const N = (t, o) => { const b = { Title: t, Author: "Hale, Ann", Status: "Finished", "End date": "2026-03-05", ...o }; return HN.map(h => b[h] ?? ""); };
    r = await read(csv([HN,
      N("Min", { "Audio length": "45 min", Format: "Audiobook", Rating: "4½" }), N("Hm", { "Audio length": "10h 30m", Format: "Audiobook", Rating: "★★★★½" }), N("Hrs", { "Audio length": "2 hrs 45 min", Format: "Audiobook", Rating: "3/5", "Listening speed": "150%" }), N("Colon", { "Audio length": "1:30:00 AM", Format: "Audiobook", Rating: "★★★☆☆", "Listening speed": "1.5x" }),
      N("Pages", { "Page count": "352 pages", "Word count": "85k", Format: "Print", "Publication year": "700 BCE", Rating: "n/a" }), N("Space", { "Page count": "1 234", Format: "Print", "Publication year": "03/05/2019", Rating: "-" }), N("Circa", { "Page count": "~300", Format: "Print", "Publication year": "c. 1850", Rating: "4 stars" }),
      N("Range", { "Page count": "300-350", Format: "Print", "Publication year": "19th century", Rating: "four" }), N("Long", { "Audio length": "about a day", "Listening speed": "15", Format: "Audiobook", "Publication year": "1850.5", Rating: "8/10" })]));
    const saw = {};
    for (const x of ["Min", "Hm", "Hrs", "Colon", "Pages", "Space", "Circa", "Range", "Long"]) saw[x] = await bookSays(r, x);
    check("audio lengths in words are read whole: 45 min, 10h 30m, 2 hrs 45 min, and a time of day", /0\.8 hours/.test(saw.Min) && /10\.5 hours/.test(saw.Hm) && /2\.8 hours/.test(saw.Hrs) && /1\.5 hours/.test(saw.Colon), show(saw));
    check("ratings as 4½, ★★★★½, 3/5, ★★★☆☆, and 4 stars are read", /4\.5\/5/.test(saw.Min) && /4\.5\/5/.test(saw.Hm) && /\b3\/5/.test(saw.Hrs) && /\b3\/5/.test(saw.Colon) && /\b4\/5/.test(saw.Circa), show(saw));
    check("“352 pages”, “85k” words, “1 234”, and “~300” are read", /352 pages · 85,000 words/.test(saw.Pages) && /1,234 pages/.test(saw.Space) && /300 pages/.test(saw.Circa), show(saw));
    check("“700 BCE”, a date, and “c. 1850” give the publication year", /published 700 BCE/.test(saw.Pages) && /published 2019/.test(saw.Space) && /published 1850/.test(saw.Circa), show(saw));
    check("what isn't clear is left blank: 300-350 pages, “four”, 8/10, 19th century, and a speed of 15", !/\d pages|published|\d\/5/.test(saw.Range) && !/\d hours|published|\d\/5/.test(saw.Long), saw.Range + saw.Long);
    rep = await report(r);
    check("and reported, with the column and what it says", ["2 books have a Rating the page can't use", "Range (“four”)", "Long (“8/10”)", "2 books have a length, speed, or percent the page can't read", "Range (Page count “300-350”)", "Listening speed “15”", "Audio length “about a day”", "Range (“19th century”)", "Long (“1850.5”)"].every(x => rep.includes(x)), rep);
    check("“n/a” and a dash are blank, and aren't reported", !/Pages \(|Space \(/.test(rep), rep);
    await r.context().close();

    // LibreOffice writes a length as a time of day: 15:00, 0:45, 12:30, and 30:30 from the template
    r = await read(csv([HN, ...[["Fifteen", "03:00:00 PM"], ["Quarters", "12:45:00 AM"], ["Noon", "12:30:00 PM"], ["Thirty", "30:30:00"]].map(([x, l]) => N(x, { "Audio length": l, Format: "Audiobook" }))]));
    const lo = []; for (const x of ["Fifteen", "Quarters", "Noon", "Thirty"]) lo.push((await bookSays(r, x)).match(/([\d.]+) hours/)?.[1]);
    check("audio lengths written as a time of day, as LibreOffice does, keep their hours", show(lo) === show(["15", "0.8", "12.5", "30.5"]), show(lo));
    await r.context().close();

    // a matrix with the reader's own names
    const own = (cells, sep) => [["Title", "Author", "Status", "End date", "Plot", "Prose", "Heart", "Matrix Average", "Rating"], ...cells].map(x => x.join(sep)).join("\n");
    const hasMatrix = pg => pg.$$eval("#main h2", hs => hs.some(h => h.textContent === "The matrix, month by month"));
    r = await read(own([["A", "X", "Finished", "2026-03-01", "4,5", "4", "3,5", "4", "4,5"], ["B", "X", "Finished", "2026-03-02", "4", "4", "3", "3,67", "4"]], ";"));
    check("a renamed matrix with decimal commas is on the page", await hasMatrix(r), "");
    await r.context().close();
    r = await read(own([["A", "X", "Finished", "2026-03-01", "4.5", "4", "3.5", "4", "4.5"], ["B", "X", "Finished", "2026-03-02", "4", "4", "n/a", "#DIV/0!", "4"], ["C", "X", "Finished", "2026-03-03", ".5", "good", "3", "", ".5"]], ","));
    rep = await report(r);
    check("and one with a stray word, which is reported; “n/a” isn't", (await hasMatrix(r)) && rep.includes("1 book has a matrix score the page can't use") && rep.includes("C (Prose “good”)"), rep);
    const rowB = await r.$$eval(".tbl-wrap tbody tr", ts => ts.map(t => [...t.children].map(c => c.textContent)).find(c => c[0] === "B"));
    check("a rating and a score of “.5” are 0.5, not 5", !/“\.5”/.test(rep) && /\b0\.5\/5/.test(await bookSays(r, "C")), rep);
    check("a formula's error in Matrix Average isn't an average of 0", !!rowB && !rowB.includes("0"), show(rowB));
    await r.context().close();
    r = await read(["Title,Author,Status,End date,My notes,Plot,Matrix Average,Rating", "A,X,Finished,2026-03-01,loved it,4,4,4", "B,X,Finished,2026-03-02,fine,3,3,3"].join("\n"));
    const heads = await r.$$eval(".tbl-wrap th", ts => ts.map(t => t.dataset.k));
    check("a column of words beside the matrix isn't taken for a score", heads.includes("plot") && !heads.includes("my notes"), show(heads));
    await r.context().close();

    // a year and no month
    r = await read(csv([["Title", "Author", "Status", "Year read", "Month read", "Rating"], ["Dated", "A", "Finished", 2025, "March", 4], ["Old One", "B", "Finished", 2025, "", 5], ["Old Two", "B", "", 2025, "", ""]]));
    rows = await rowsOf(r);
    const line = await r.$eval("#main .insight", e => e.textContent);
    check("a row with only a Title and Year read counts as finished, Status blank", (await tiles(r))[0].v === "3", show((await tiles(r))[0]));
    check("books with no month have a row of their own, last, which isn't a button", show(rows) === show(["Mar: Dated", "No month: Old One, Old Two"]) && (await r.$$eval(".mrow", rs => rs.map(x => x.querySelector(".mlabel").tagName).join())) === "BUTTON,DIV", show(rows));
    check("the monthly average leaves them out, and the line says so", /^An average of 1 book a month across 1 month\./.test(line) && /2 books have no month recorded and aren't in this chart\.$/.test(line), line);
    await r.evaluate(() => document.querySelectorAll(".mrow .book")[0].click()); await r.waitForTimeout(200);
    await r.keyboard.press("ArrowDown"); await r.waitForTimeout(200);
    check("the arrow keys reach that row", /Old One/.test(await r.$eval("#bookm-h", e => e.textContent)), "");
    await r.context().close();
    r = await read(csv([["Title", "Author", "Year read"], ["Only One", "A", 2024]]));
    const lone1 = await r.$eval("#main .insight", e => e.textContent);
    check("the same with no Status column; and with no months at all, no average is given", (await tiles(r))[0].v === "1" && lone1 === "1 book has no month recorded and isn't in this chart.", lone1);
    await r.context().close();

    // encodings
    const accents = 'Title,Author,Status,End date,Rating\nLes Misérables,"Brontë, Emily",Finished,2026-03-01,4';
    const label = pg => pg.$eval("button.book", b => b.getAttribute("aria-label"));
    r = await read(Buffer.from(accents, "latin1"), "plain.csv");
    rep = await report(r);
    check("a Windows CSV keeps its accents, and Check your sheet says how it was read", (await label(r)).startsWith("Les Misérables by Emily Brontë") && /1 file isn't saved as UTF-8/.test(rep) && rep.includes("plain.csv"), (await label(r)) + rep);
    await r.context().close();
    r = await read(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Title\tAuthor\tStatus\tEnd date\tRating\r\nLes Misérables\tBrontë, Emily\tFinished\t2026-03-01\t4', "utf16le")]), "unicode.txt");
    check("so does Excel's Unicode Text, with nothing to report", (await label(r)).startsWith("Les Misérables by Emily Brontë") && !(await report(r)), await label(r));
    await r.context().close();
    r = await read(accents);
    check("a UTF-8 file is read as before", (await label(r)).startsWith("Les Misérables by Emily Brontë") && !(await report(r)), await label(r));
    await r.context().close();
  }

  console.log("\nImage dialogs: each set's own choices, saved picks, and what the notes say");
  {
    const HI = ["Title", "Author", "Status", "End date", "Genre", "Rating", "Format", "Page count", "Tags", "Series", "Series #", "Form", "Record ID", "Author gender", "Bipoc author?", "Publication year", "Audio length", "Listening speed"];
    const log = rows => csv([HI, ...rows.map(o => HI.map(h => o[h] ?? ""))]);
    const year = (y, n = 12, extra = () => ({})) => Array.from({ length: n }, (_, i) => ({ Title: `Book ${y}-${String(i + 1).padStart(2, "0")}`, Author: "Hale, Ann", Status: "Finished", "End date": `${y}-${String((i % 12) + 1).padStart(2, "0")}-1${i % 9}`, Genre: i % 2 ? "Fantasy" : "Literary", Rating: [5, 4, 4.5][i % 3], Format: i % 2 ? "Print" : "Ebook", "Page count": 200 + i, Tags: ["river", "grief", "city", "moon"][i % 4], "Author gender": "Female", "Publication year": 1990 + i * 3, ...extra(i) }));
    const page2 = async (text, init) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      if (init) await pg.addInitScript(init);
      await pg.route(/^https?:\/\//, r => r.abort());
      await pg.goto("file://" + HTML);
      await load2(pg, text);
      return pg;
    };
    const load2 = async (pg, text) => { await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) }); await pg.waitForTimeout(500); };
    const openSet = async (pg, y) => { if (y) { await pg.selectOption(".yearsel", y); await pg.waitForTimeout(250); } await pg.click("#wrap-open"); await shareReady(pg); };
    const shut = async pg => { await pg.keyboard.press("Escape"); await pg.waitForTimeout(300); };
    const row = (pg, name, what) => pg.evaluate(([n, w]) => [...document.querySelectorAll("#w-list li")].find(l => l.querySelector(".nm").textContent.startsWith(n)).querySelector(w).click(), [name, what]);
    const include = async (pg, name) => { await row(pg, name, "input"); await shareReady(pg); };
    const view = async (pg, name) => { await row(pg, name, ".nm"); await shareReady(pg); };
    const notes = pg => pg.$$eval("#w-basis li", ls => ls.map(l => l.textContent));
    const click = (pg, sel) => pg.$eval(sel, e => e.click());
    const filterBy = async (pg, name) => { await pg.evaluate(n => [...document.querySelectorAll("svg .hit.click")].find(h => h.getAttribute("aria-label") === "Filter: " + n).dispatchEvent(new MouseEvent("click", { bubbles: true })), name); await pg.waitForTimeout(350); };

    const said2 = pg => pg.$eval("#share-status", e => e.textContent.trim());

    // a year's own choices
    let q = await page2(log([...year(2025), ...year(2026)]));
    const GENDER = '#w-copts [data-card="yprofile"] [data-opt="gender"]';
    const both = async () => { await view(q, "My reading profile"); return `${await q.$eval(GENDER, i => i.checked)} ${(await notes(q)).some(x => /^Authors:/.test(x))}`; };
    await openSet(q, "2026"); await include(q, "My reading profile"); await shut(q);
    await openSet(q, "2025"); await include(q, "My reading profile"); await click(q, GENDER); await shareReady(q); await shut(q);
    await openSet(q, "2026"); const g26 = await both(); await shut(q);
    await openSet(q, "2025"); const g25 = await both(); await shut(q);
    check("Author gender's box always matches the image: on in 2025, off in 2026, whichever was open before", g25 === "true true" && g26 === "false false", `2025: ${g25}, 2026: ${g26} (box, image)`);
    await q.context().close();

    q = await page2(log(year(2025)));
    await filterBy(q, "Fantasy"); await openSet(q); await include(q, "Standouts"); await shut(q);
    await clearFilter(q); await q.waitForTimeout(300); await filterBy(q, "Literary"); await openSet(q);
    const menu = await q.$$eval('#w-copts [data-card="ysuper"] select option', os => os.map(o => o.textContent.split(" · ")[0]));
    check("Standouts' pick menu lists the books in this set, not the last filter's", show(menu) === show(["None", ...[1, 3, 5, 7, 9, 11].map(n => `Book 2025-${String(n).padStart(2, "0")}`)]), show(menu));
    await q.context().close();

    // top picks that match no book any more
    const fourteen = year(2025, 14);
    q = await page2(log(fourteen));
    await q.evaluate(ks => localStorage.setItem("wrapup:featured:2025", JSON.stringify(ks)), fourteen.slice(0, 10).map(b => b.Title.toLowerCase().replace(/-/g, " ") + "|ann hale"));
    const picks = async name => { await view(q, name); return q.evaluate(() => { const i = [...document.querySelectorAll(".w-pick input")]; return `${document.querySelector(".w-pick h4").textContent} / ${i.filter(x => x.checked).length} ticked, ${i.filter(x => !x.disabled).length} can be`; }); };
    await openSet(q); let pk = await picks("My top picks");
    check("ten picks fill the list", pk === "My top picks: 10 of up to 10 / 10 ticked, 10 can be", pk);
    await shut(q); await load2(q, log(fourteen.map((b, i) => ({ ...b, "Record ID": "R-" + i })))); await openSet(q); pk = await picks("My five-star reads");
    check("picks that no longer match a book don't count, and don't stop new ones", pk === "My top picks: 0 of up to 10 / 0 ticked, 14 can be", pk);
    await click(q, ".w-pick input"); await shareReady(q); pk = await picks("My top picks");
    const kept = await q.evaluate(() => JSON.parse(localStorage.getItem("wrapup:featured:2025")));
    check("a new pick takes hold, ahead of the old ones", pk === "My top picks: 1 of up to 10 / 1 ticked, 14 can be" && /^id:R-/.test(kept[0]) && kept.length === 10, pk + show(kept));
    await shut(q); await q.click(".topshelf button.book"); await q.waitForTimeout(250);
    check("a book's details offer it as a pick again", await q.$eval("[data-feat]", i => !i.disabled), "");
    await q.context().close();

    // threads that aren't on these books
    q = await page2(log(year(2025)));
    const threads = () => q.evaluate(() => ({ intro: document.querySelector("#w-threads .h3sub").textContent, on: [...document.querySelectorAll("#w-threads [data-tag]")].filter(i => i.checked).map(i => i.dataset.tag), saved: JSON.parse(localStorage.getItem("wrapup:threads:2025") || "[]").map(x => x.t) }));
    await openSet(q); await view(q, "Threads of the year");
    await click(q, '#w-threads [data-tag="river"]'); await shareReady(q); // the three suggestions, and river
    const mineWas = await threads(); await shut(q);
    await load2(q, log(year(2025).map(b => ({ ...b, Tags: { river: "Rivers", grief: "Sorrow", city: "Towns", moon: "Moons" }[b.Tags] })))); await openSet(q); await view(q, "Threads of the year");
    let th = await threads();
    check("with the tags respelled in the sheet, the threads shown are called suggestions", mineWas.on.length === 4 && /^Suggested from your tags\./.test(th.intro), show(mineWas) + show(th));
    await click(q, '#w-threads [data-tag]:checked'); await shareReady(q); const after = await threads();
    check("and unticking one takes it off", after.on.length === 2 && /^Your threads: 2 of up to 6\./.test(after.intro), show(after));
    await q.context().close();

    q = await page2(log(year(2025, 24, i => ({ Tags: ["river", "grief", "city", "moon", "salt", "fern"][i % 6] }))));
    await openSet(q); await view(q, "Threads of the year"); await click(q, '#w-threads [data-tag="salt"]'); await shareReady(q);
    const all4 = (await threads()).saved; await shut(q);
    await filterBy(q, "Fantasy"); await openSet(q); await view(q, "Threads of the year"); th = await threads();
    const here = th.on;
    check("under a filter, threads you picked that its books don't have are counted and mentioned", here.length < all4.length && th.intro.includes(`Your threads: ${all4.length} of up to 6.`) && / more you picked (is a tag|are tags) these books don't have\.$/.test(th.intro), show(all4) + show(th));
    await click(q, `#w-threads [data-tag="${here[0]}"]`); await shareReady(q); th = await threads();
    check("and changing the others keeps them", show([...th.saved].sort()) === show(all4.filter(x => x !== here[0]).sort()), show(th.saved));
    await q.context().close();

    // a thread's name: the buttons while it's typed, and a set made before it changed
    q = await page2(log(year(2025)), () => {
      navigator.canShare = () => true;
      navigator.share = async () => {};
      const f = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (cb, ...a) { return f.call(this, b => setTimeout(() => cb(b), window.__slow || 0), ...a); };
    });
    await openSet(q); await view(q, "Threads of the year");
    const typeName = (v, ev) => q.evaluate(([v, ev]) => { const i = document.querySelector("#w-threads [data-name]"); i.focus(); i.value = v; i.dispatchEvent(new Event(ev, { bubbles: true })); return ["share-dl", "share-copy", "share-native", "share-zip"].map(b => document.getElementById(b).disabled).join(); }, [v, ev]);
    check("while a thread's name is typed, Download, Copy, Share, and ZIP are off", (await typeName("Water", "input")) === "true,true,true,true", "");
    await q.waitForTimeout(700); await shareReady(q);
    await typeName("Waters", "input"); await typeName("Water", "input"); await q.waitForTimeout(700); await shareReady(q);
    check("typed and put back, they come on again", await q.$eval("#share-dl", b => !b.disabled), "");
    await q.evaluate(() => { window.__slow = 250; document.querySelector("#share-native").click(); }); await q.waitForTimeout(300);
    await typeName("Rivers I read", "change");
    await q.waitForFunction(() => !document.querySelector("#share-native").disabled && !/Making image/.test(document.querySelector("#share-status").textContent), null, { timeout: 20000 });
    check("renaming a thread while Share all makes the images: the old ones aren't offered", (await q.$eval("#share-native", b => b.textContent)) === "Share all…" && !/Making image|ready/.test(await said2(q)), (await said2(q)) + await q.$eval("#share-native", b => b.textContent));
    await q.context().close();

    // what the notes and the status line say
    q = await page2(log([...year(2025, 8, i => (i < 3 ? { Format: "Audiobook", "Page count": "", "Audio length": `${8 + i}:00`, "Listening speed": 1.5 } : {}))]));
    await openSet(q); await include(q, "Standouts"); await view(q, "Standouts");
    const speedNote = async () => (await notes(q)).find(x => /^Longest audiobook/.test(x)) || "";
    const spoken = await speedNote(); await click(q, '#w-copts [data-opt="hideSpeed"]'); await shareReady(q); const hushed = await speedNote();
    check("Standouts' note follows the box that hides the listening speed", /is shown under it\.$/.test(spoken) && /Listening speed is hidden, as you chose\.$/.test(hushed), hushed);
    await include(q, "Notes from my reading year"); await q.fill("#w-note-in", "A year of rivers"); await q.waitForTimeout(600); await shareReady(q); await view(q, "Notes from my reading year");
    check("the note's own note says it's kept in this browser", (await notes(q)).some(x => /^Kept in this browser until you clear the box, for 2025 alone: it isn't saved in your sheet or sent anywhere/.test(x)) && !(await notes(q)).some(x => /isn't saved in your browser/.test(x)), show(await notes(q)));
    await q.evaluate(() => { try { navigator.clipboard.write = async () => {}; } catch (e) {} if (!navigator.clipboard) Object.defineProperty(navigator, "clipboard", { value: { write: async () => {} } }); if (!window.ClipboardItem) window.ClipboardItem = class {}; });
    await view(q, "The year"); const said = () => q.$eval("#share-status", e => e.textContent); const before = await said();
    await click(q, "#share-copy"); await q.waitForTimeout(500); const mid = await said(); await click(q, "#share-copy"); await q.waitForTimeout(3000);
    check("“Copied” goes away after a second copy too", /^Copied\./.test(mid) && (await said()) === before && before !== mid, `${before} → ${mid} → ${await said()}`);
    await click(q, "#share-copy"); await q.waitForTimeout(400); await view(q, "The whole shelf"); const shelfSays = await said(); await q.waitForTimeout(2600);
    check("and moving to another image leaves that image's own line", (await said()) === shelfSays && shelfSays !== before, `${shelfSays} → ${await said()}`);
    await q.context().close();

    q = await page2(log([...Array.from({ length: 8 }, (_, i) => ({ Title: `Tide ${i + 1}`, Author: "Sato, Ren", Status: "Finished", "End date": `2025-03-0${i + 1}`, Rating: 4, Form: "Manga", Series: "Tide", "Series #": i + 1 })), { Title: "Solo", Author: "Lind, Mo", Status: "Finished", "End date": "2025-03-20", Rating: 5 }]));
    await q.evaluate(() => localStorage.setItem("wrapup:featured:2025", JSON.stringify(["tide 1|ren sato", "tide 2|ren sato", "tide 3|ren sato", "tide 4|ren sato", "solo|mo lind"])));
    await openSet(q); await view(q, "The year");
    check("The year's note counts the books picked, not the places they take", (await notes(q)).includes("Covers: the first 5 books you picked."), show(await notes(q)));
    await view(q, "The whole shelf");
    check("with a stack, the status line counts the covers that are drawn", (await said2(q)) === "4 books show title cards: no cover is set up yet.", await said2(q));
    await q.context().close();

    q = await page2(log(year(2025, 6, i => ({ Format: "", "Publication year": "", "Bipoc author?": i ? "" : "TRUE" }))));
    await openSet(q); await include(q, "My reading profile"); for (const k of ["gender", "bipoc"]) { await click(q, `#w-copts [data-opt="${k}"]`); await q.waitForTimeout(250); }
    const lone = await q.$eval('#w-copts [data-card="yprofile"] [data-why]', e => e.textContent);
    check("a year's profile with one section doesn't blame a numbers image the year doesn't have", lone === "This year has only one section to show, and the image needs two.", lone);
    await q.context().close();
  }

  console.log("\nCover lookup: switching it off, changing other settings, and its pace");
  {
    const HL = ["Title", "Author", "Status", "End date", "Rating", "ISBN"];
    const books = (name, n, isbn) => csv([HL, ...Array.from({ length: n }, (_, i) => [`${name} ${i + 1}`, `Writer ${i + 1}`, "Finished", `2025-${String((i % 12) + 1).padStart(2, "0")}-10`, 4, isbn ? 9780000000000 + i : ""])]);
    const cors = { "access-control-allow-origin": "*" };
    // stand-ins for the services: every search finds a cover unless "none" is asked for
    const lookupPage = async (text, { none = false } = {}) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage(),
        sent = { search: [], google: [], isbn: [] };
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => {
        const u = new URL(r.request().url()), now = Date.now();
        if (u.pathname === "/search.json") { sent.search.push({ now, title: u.searchParams.get("title") }); return r.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ docs: none ? [] : [{ title: "x", cover_i: sent.search.length }] }) }); }
        if (/googleapis\.com$/.test(u.hostname) && u.pathname.startsWith("/books")) { sent.google.push(now); return r.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "{}" }); }
        if (u.pathname.startsWith("/b/isbn/")) sent.isbn.push(now);
        return r.abort();
      });
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
      await pg.waitForTimeout(500);
      return [pg, sent];
    };
    const flip = (pg, label) => pg.evaluate(l => [...document.querySelectorAll("#setm .tog")].find(x => x.querySelector("b").textContent === l).querySelector("input").click(), label);
    const status = pg => pg.$eval("#setm .setsec", e => e.innerText.replace(/\s+/g, " "));
    const until = async (f, ms = 15000) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 50)); };

    let [pl, sent] = await lookupPage(books("Quiet Book", 12), { none: true });
    await pl.click("#set-open");
    await flip(pl, "Look up covers");
    await until(() => sent.search.length >= 2);
    await flip(pl, "Look up covers");
    await pl.waitForTimeout(300);
    let was = sent.search.length;
    await pl.waitForTimeout(3500);
    check("switching cover lookup off stops it: nothing more is sent", was >= 2 && sent.search.length === was, `${was} → ${sent.search.length}`);
    check("and Settings says it's off, with nothing in line", /Cover lookup is off/.test(await status(pl)) && !/in line/.test(await status(pl)), await status(pl));
    await flip(pl, "Look up covers");
    await until(() => sent.search.length > was);
    check("switched on again, it carries on", sent.search.length > was, `${was} → ${sent.search.length}`);
    await pl.context().close();

    [pl, sent] = await lookupPage(books("Quiet Book", 8), { none: true });
    await pl.click("#set-open");
    await flip(pl, "Look up covers");
    await flip(pl, "Also try Google Books");
    await until(() => sent.google.length >= 1);
    await flip(pl, "Also try Google Books");
    await pl.waitForTimeout(300);
    was = sent.google.length;
    const wasOL = sent.search.length;
    await pl.waitForTimeout(3500);
    check("switching only Google Books off stops requests to Google, and Open Library goes on", was >= 1 && sent.google.length === was && sent.search.length > wasOL, `Google ${was} → ${sent.google.length}, Open Library ${wasOL} → ${sent.search.length}`);
    await pl.context().close();

    [pl, sent] = await lookupPage(books("Quiet Book", 6));
    await pl.click("#set-open");
    await flip(pl, "Look up covers");
    await until(() => sent.search.length >= 2);
    await flip(pl, "Web font"); await flip(pl, "Share-image fallback"); await flip(pl, "Web font");
    await until(() => sent.search.length >= 6);
    await pl.waitForTimeout(2500);
    check("changing the web font or the share-image fallback during a lookup doesn't start it over: one search a book", sent.search.length === 6 && new Set(sent.search.map(x => x.title)).size === 6, show(sent.search.map(x => x.title)));
    check("and Settings counts each cover once", /Found 6 new covers this visit\./.test(await status(pl)), await status(pl));
    const span = sent.search[5].now - sent.search[0].now;
    check("searches go out no faster than one a second", span >= 4700, `6 in ${span} ms`);
    await pl.context().close();

    [pl, sent] = await lookupPage(books("First File", 10), { none: true });
    await pl.click("#set-open");
    await flip(pl, "Look up covers");
    await until(() => sent.search.length >= 1);
    await pl.setInputFiles("#file", { name: "second.csv", mimeType: "text/csv", buffer: Buffer.from(books("Second File", 3)) });
    await pl.waitForTimeout(300);
    was = sent.search.length;
    await until(() => sent.search.length > was + 1);
    check("loading another file stops the lookup for the first one's books", sent.search.length > was + 1 && sent.search.slice(was).every(x => /^Second File/.test(x.title)), show(sent.search.map(x => x.title)));
    await pl.context().close();

    [pl, sent] = await lookupPage(books("Numbered Book", 110, true));
    await pl.click("#set-open");
    await flip(pl, "Look up covers");
    await until(() => sent.isbn.length >= 90, 30000);
    await pl.waitForTimeout(2500);
    check("no more than 90 covers are asked for by ISBN in five minutes; the other books are searched for by title", sent.isbn.length === 90 && sent.search.length > 0, `${sent.isbn.length} by ISBN, ${sent.search.length} searches`);
    await pl.context().close();
  }

  console.log("\nLoading and saving: logs that can't be saved or read, a published sheet, and forgetting");
  {
    const HL = ["Title", "Author", "Status", "End date", "Rating"];
    const log = (name, n) => csv([HL, ...Array.from({ length: n }, (_, i) => [`${name} ${i + 1}`, "Hale, Ann", "Finished", `2025-0${i + 1}-10`, 4])]);
    const file = (name, text) => ({ name, mimeType: "text/csv", buffer: Buffer.from(text) });
    const give = async (pg, name, text) => { await pg.setInputFiles("#file", file(name, text)); await pg.waitForTimeout(700); };
    const say = (pg, sel) => pg.$$eval(sel, es => es.map(e => e.innerText.replace(/\s+/g, " ")).join(" | "));
    const count = async pg => (await tiles(pg))[0]?.v;
    const saved = pg => pg.evaluate(() => [localStorage.getItem("wrapup:data")?.slice(0, 60).split("\n")[1] ?? null, localStorage.getItem("wrapup:name")]);
    const tap = (pg, sel) => pg.evaluate(s => document.querySelector(s)?.click(), sel);
    const big = csv([[...HL, "My own notes"], ["Big Book 1", "Hale, Ann", "Finished", "2025-01-10", 4, "x".repeat(5.6e6)], ["Big Book 2", "Hale, Ann", "Finished", "2025-02-10", 4, ""], ["Big Book 3", "Hale, Ann", "Finished", "2025-02-11", 4, ""]]);

    // a log the browser won't save
    let q = await open(log("Old Book", 2));
    await give(q, "new-log.csv", big);
    check("a log too big to save still opens", (await count(q)) === "3", await count(q));
    check("and the page says it couldn't be saved, and what opens next time", /This log couldn't be saved in your browser\..*Next time, the page opens the last log it saved \(log\.csv, .*20\d\d\)\./.test(await say(q, "#main .filterbar")), await say(q, "#main .filterbar"));
    check("the footer doesn't say it's saved", /Showing new-log\.csv, which isn't saved in this browser\. Your reading data is read in this browser\./.test(await say(q, "#foot")), await say(q, "#foot"));
    check("the log saved before keeps its own name", /^Old Book 1/.test((await saved(q))[0]) && (await saved(q))[1] === "log.csv", show(await saved(q)));
    await q.reload(); await q.waitForTimeout(700);
    check("the next visit opens that log, under that name", (await count(q)) === "2" && /Showing log\.csv, saved in this browser only/.test(await say(q, "#foot")), `${await count(q)}; ${await say(q, "#foot")}`);
    await q.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "wrapup:name" && v === "half.csv") throw new Error("full"); return set.call(this, k, v); }; });
    await give(q, "half.csv", log("Half Book", 1));
    check("when only the file's name won't save, the earlier log and name are put back together", /^Old Book 1/.test((await saved(q))[0]) && (await saved(q))[1] === "log.csv", show(await saved(q)));
    await give(q, "small.csv", log("Small Book", 1));
    check("the notice goes when a log that can be saved is opened", !/couldn't be saved/.test(await say(q, "#main")) && (await saved(q))[1] === "small.csv", show(await saved(q)));
    await q.context().close();
    q = await (await browser.newContext()).newPage();
    await q.route(/^https?:\/\//, r => r.abort());
    await q.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("blocked"); }; });
    await q.goto("file://" + HTML);
    await give(q, "log.csv", log("Old Book", 2));
    check("with saving blocked, the page says the log will need loading again", (await count(q)) === "2" && /Next time, you'll need to load it again\./.test(await say(q, "#main .filterbar")), await say(q, "#main .filterbar"));
    await q.context().close();

    // a file that can't be read
    q = await open("Title;Author;Status;End date;Rating\nUn livre;Hale, Ann;Finished;2025-01-10;3,5\nDeux;Hale, Ann;Finished;2025-02-10;4,5");
    await give(q, "<b>wrong</b>.csv", "a,b\n1,2");
    check("a file that can't be read leaves the open log on the page", (await count(q)) === "2" && !(await q.$(".welcome")) && (await q.evaluate(() => !document.querySelector("#bar").hidden)), await say(q, "#main"));
    check("and a notice says so, names the file, and has focus", /Couldn't read <b>wrong<\/b>\.csv: couldn't find a header row with a Title column\. What's on the page hasn't changed\./.test(await say(q, "#main .filterbar")) && (await q.evaluate(() => document.activeElement?.classList.contains("badfile"))), await say(q, "#main .filterbar"));
    check("the log is still saved under its own name", (await saved(q))[1] === "log.csv" && /Showing log\.csv, saved/.test(await say(q, "#foot")), show(await saved(q)));
    await q.evaluate(() => [...document.querySelectorAll(".badfile .btn")].find(b => b.textContent === "Dismiss")?.click());
    check("Dismiss removes it and puts focus on the heading", !(await q.$(".badfile")) && (await q.evaluate(() => document.activeElement?.tagName === "H1")), await say(q, "#main .filterbar"));
    await q.evaluate(() => { Blob.prototype.arrayBuffer = () => Promise.reject(new Error("gone")); });
    await give(q, "folder", "Title\nx");
    check("a folder, or a file that's gone, is reported too", /Couldn't read folder: the browser couldn't open it\./.test(await say(q, "#main .filterbar")), await say(q, "#main .filterbar"));
    await q.context().close();
    q = await (await browser.newContext()).newPage();
    await q.route(/^https?:\/\//, r => r.abort());
    await q.goto("file://" + HTML);
    await q.click("#try-sample"); await q.waitForTimeout(500);
    const samples = await count(q);
    await give(q, "wrong.csv", "a,b\n1,2");
    check("with the sample books open, they stay, still marked as samples", !!samples && (await count(q)) === samples && /Showing sample books/.test(await say(q, "#foot")), await say(q, "#foot"));
    await q.context().close();

    // a published sheet
    const PUB = "https://sheet.test/pub?output=csv";
    let answer = { status: 200, contentType: "text/html", body: "<!DOCTYPE html><title>Sign in</title><p>Sign in, to continue</p>" };
    const pubPage = async () => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => (r.request().url() === PUB ? r.fulfill({ ...answer, headers: { "access-control-allow-origin": "*" } }) : r.abort()));
      await pg.goto("file://" + HTML);
      return pg;
    };
    const link = async pg => {
      await pg.evaluate(() => document.querySelector("#bar").hidden ? document.querySelector("#foot-set").click() : document.querySelector("#set-open").click());
      await pg.fill("#setm .urlrow input", PUB);
      await pg.click("#setm .urlrow button"); await pg.waitForTimeout(600);
      const says = await pg.textContent("#setm .urlrow button");
      await pg.keyboard.press("Escape"); await pg.waitForTimeout(300);
      return says;
    };
    q = await pubPage();
    await give(q, "log.csv", log("Old Book", 2));
    let says = await link(q);
    check("Settings says when a published link isn't a reading log", says === "Couldn't load that link", says);
    check("and the log that was open stays open", (await count(q)) === "2", await say(q, "#main"));
    await q.reload(); await q.waitForTimeout(700);
    check("the next visit shows the saved copy, marked Not up to date", (await count(q)) === "2" && /Not up to date\. Couldn't load your published sheet just now/.test(await say(q, "#main .filterbar")), await say(q, "#main"));
    await give(q, "fresh.csv", log("Fresh Book", 3));
    check("opening a file yourself takes that notice away", (await count(q)) === "3" && !/Not up to date/.test(await say(q, "#main")), await say(q, "#main .filterbar"));
    answer = { status: 200, contentType: "text/csv", body: log("Sheet Book", 4) };
    says = await link(q);
    check("a link that is a reading log loads", says === "Loaded" && (await count(q)) === "4", `${says}, ${await count(q)}`);
    await tap(q, "#forget");
    check("Forget the saved data says the published sheet will load again", /Your published sheet will load again/.test(await say(q, "#foot")), await say(q, "#foot"));
    answer = { status: 200, contentType: "text/csv", body: big };
    await q.reload(); await q.waitForTimeout(1200);
    check("a published sheet too big to save opens with no notice, and the footer says it isn't saved", (await count(q)) === "3" && !/couldn't be saved/.test(await say(q, "#main")) && /your published sheet, which isn't saved in this browser/.test(await say(q, "#foot")), await say(q, "#foot"));
    await q.context().close();
    q = await pubPage();
    await q.click("#try-sample"); await q.waitForTimeout(500);
    answer = { status: 200, contentType: "text/csv", body: log("Sheet Book", 4) };
    await link(q);
    check("a published sheet loaded over the sample books isn't marked as samples", (await count(q)) === "4" && !/sample/i.test(await say(q, "#foot")), await say(q, "#foot"));
    await q.context().close();

    // forgetting
    const seed = pg => pg.evaluate(() => { localStorage.setItem("wrapup:note:2025", "a good year"); localStorage.setItem("wrapup:featured:2025", "[]"); localStorage.setItem("wrapup-handle", "@me"); localStorage.setItem("wrapup-look:x|y", "none"); localStorage.setItem("another-page", "1"); });
    const keys = pg => pg.evaluate(() => Object.keys(localStorage).sort());
    q = await open(log("Old Book", 2));
    await seed(q);
    await tap(q, "#forget");
    check("Forget the saved data says what stays", /Your notes, picks, shelves, picked covers, and Settings stay\./.test(await say(q, "#foot")), await say(q, "#foot"));
    await tap(q, '#foot [data-f="yes"]'); await q.waitForTimeout(800);
    let ks = await keys(q);
    check("Forget the log removes the log, its name, and its date, and nothing else", !!(await q.$(".welcome")) && !ks.some(k => /^wrapup:(data|name|saved-at)$/.test(k)) && ["wrapup:note:2025", "wrapup:featured:2025", "wrapup-handle", "wrapup:settings", "another-page"].every(k => ks.includes(k)), show(ks));
    await give(q, "log.csv", log("Old Book", 2));
    await tap(q, "#forget"); await tap(q, '#foot [data-f="all"]');
    check("Forget everything asks again first, with focus on Keep it", /Forget everything\? .*It can't be undone\./.test(await say(q, "#foot")) && (await q.evaluate(() => document.activeElement?.dataset.f === "no")) && (await keys(q)).includes("wrapup:note:2025"), await say(q, "#foot"));
    await tap(q, '#foot [data-f="no"]');
    check("Keep it keeps everything", (await keys(q)).includes("wrapup:data") && (await keys(q)).includes("wrapup:note:2025") && (await q.evaluate(() => document.activeElement?.id === "forget")), show(await keys(q)));
    await tap(q, "#forget"); await tap(q, '#foot [data-f="all"]'); await tap(q, '#foot [data-f="really"]'); await q.waitForTimeout(800);
    ks = await keys(q);
    check("Yes, forget everything removes all the page has saved, and nothing of another page's", !!(await q.$(".welcome")) && show(ks) === show(["another-page"]), show(ks));
    await q.context().close();

    // column names are text, never HTML
    const bad = `"><img src=x onerror="window.__ran=1">`;
    q = await open(csv([["Title", "Author", "Status", "End date", "Rating", bad, 'The "Wow" factor', "Pace", "Matrix Average"], ["Plot A", "Hale, Ann", "Finished", "2025-01-10", 4, 4, 2, 1, 3], ["Plot B", "Hale, Ann", "Finished", "2025-01-12", 4, 3, 5, 3, 3], ["Plot C", "Hale, Ann", "Finished", "2025-02-12", 4, "great", 3, 2, 3]]));
    await q.evaluate(() => { const d = document.querySelector("details.table"); if (d) d.open = true; document.querySelector(".filterbar.report .btn")?.click(); });
    await month(q, "2025-jan"); await month(q, "year");
    await q.evaluate(() => document.querySelector("details.table") && (document.querySelector("details.table").open = true));
    check("HTML in a column's name is shown as text and never runs", !(await q.evaluate(() => window.__ran)) && !(await q.$('#root img[src="x"]')), await q.evaluate(() => `ran: ${window.__ran}`));
    const sortBy = async i => { await q.evaluate(i => document.querySelectorAll("details.table th button")[i].click(), i); return q.$$eval("details.table td button", bs => bs.map(b => b.textContent).join()); };
    const at = await q.$$eval("details.table th", ts => ts.findIndex(t => /wow/i.test(t.dataset.k)));
    const order = await sortBy(at);
    check("a column with quotation marks in its name sorts, and keeps focus", order === "Plot B,Plot C,Plot A" && (await q.evaluate(() => /wow/i.test(document.activeElement?.closest("th")?.dataset.k || ""))), order);
    const pace = await sortBy(at + 1);
    check("so does one named like something the page works out itself", pace === "Plot B,Plot C,Plot A", pace);
    await q.context().close();
  }

  console.log("\nCovers that hold up an image, planning long cards, and small display fixes");
  {
    const HL = ["Title", "Author", "Status", "End date", "Rating", "Cover URL", "Found cover", "Series", "Series #", "Month read", "Year read", "Freeform thoughts"];
    const log = rows => csv([HL, ...rows.map(r => HL.map(h => r[h] ?? (h === "Status" ? "Finished" : h === "Rating" ? 4 : "")))]);
    const png = await (async () => { const pg = await browser.newPage(); const u = await pg.evaluate(() => { const c = document.createElement("canvas"); c.width = 60; c.height = 90; c.getContext("2d").fillRect(0, 0, 60, 90); return c.toDataURL("image/png").split(",")[1]; }); await pg.close(); return Buffer.from(u, "base64"); })();
    const img = { status: 200, contentType: "image/png", headers: { "access-control-allow-origin": "*" }, body: png };
    // good.test answers, slow.test never does until told to, late.test answers after 13 seconds
    const coverPage = async (text, opts = {}) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts })).newPage(), net = { slow: false };
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      if (opts.init) await pg.addInitScript(opts.init);
      await pg.route(/^https?:\/\//, async r => {
        const u = new URL(r.request().url());
        if (u.hostname === "good.test" || (u.hostname === "slow.test" && net.slow)) return r.fulfill(img);
        if (u.hostname === "slow.test") return;
        if (u.hostname === "late.test") { if (!u.search) return; await new Promise(s => setTimeout(s, 13000)); return r.fulfill(img).catch(() => {}); }
        if (u.pathname === "/search.json") return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"docs":[]}' });
        return r.abort();
      });
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
      await pg.waitForTimeout(600);
      return [pg, net];
    };
    const ready = async (pg, sel, ms) => { const t0 = Date.now(); await pg.waitForFunction(s => !document.querySelector(s).disabled, sel, { timeout: ms }).catch(() => {}); return (await pg.$eval(sel, b => b.disabled)) ? Infinity : Date.now() - t0; };
    const says = (pg, sel, re, ms) => pg.waitForFunction(([s, r]) => new RegExp(r).test(document.querySelector(s).textContent), [sel, re.source], { timeout: ms }).then(() => true, () => false);
    const three = u => log([{ Title: "Good One", Author: "Hale, Ann", "End date": "2025-01-10", "Cover URL": "https://good.test/1.png" }, { Title: "Good Two", Author: "Hale, Ann", "End date": "2025-01-11", "Cover URL": "https://good.test/2.png" }, { Title: "Held Up", Author: "Hale, Ann", "End date": "2025-01-12", ...u }]);
    const st = pg => pg.textContent("#share-status");

    // on its own: with other windows open, Firefox may not move focus when asked
    {
      const [q, net] = await coverPage(three({ "Cover URL": "https://slow.test/3.png" }));
      await q.evaluate(() => (location.hash = "2025-jan")); await q.waitForTimeout(300);
      await q.click("#share-open");
      const one = await q.$("input[name=smode][value=single]"); if (one) await one.evaluate(i => i.click());
      let ms = await ready(q, "#share-dl", 16000);
      check("a cover that never answers holds an image up for about 10 seconds, not for good", ms < 15000, `${ms} ms`);
      check("the status says it's still loading, and shows a title card", /1 cover is still loading, so that book shows a title card for now\. The image updates when it arrives\./.test(await st(q)) && !/wouldn't let/.test(await st(q)), await st(q));
      await q.evaluate(() => document.querySelector("#share-dl").focus());
      check("once its host is given up on, the status says it isn't answering", await says(q, "#share-status", /1 cover's host isn't answering, so that book shows a title card\. To try again, close this window and open it again\./, 16000), await st(q));
      await q.waitForTimeout(300);
      check("and the redraw leaves focus on Download", await q.evaluate(() => document.activeElement?.id === "share-dl"), await q.evaluate(() => document.activeElement?.id || document.activeElement?.tagName));
      net.slow = true;
      await q.keyboard.press("Escape"); await q.waitForTimeout(300);
      await q.click("#share-open");
      const again = await q.$("input[name=smode][value=single]"); if (again) await again.evaluate(i => i.click());
      check("opening the dialog again asks for it again", await says(q, "#share-status", /All 3 covers embedded/, 15000), await st(q));
      await q.context().close();
    }
    await Promise.all([
      (async () => {
        const [q] = await coverPage(three({ "Cover URL": "https://late.test/3.png" }));
        await q.click("#wrap-open");
        const ms = await ready(q, "#share-dl", 12500);
        check("My Year in Books goes ahead without a slow cover too", ms < 12500 && /1 cover is still loading/.test(await st(q)), `${ms} ms; ${await st(q)}`);
        const [d] = await Promise.all([q.waitForEvent("download", { timeout: 20000 }).catch(() => null), q.evaluate(() => document.querySelector("#share-zip").click())]);
        await q.waitForTimeout(200);
        check("a ZIP made meanwhile says whose cover it's missing", !!d && /1 cover didn't load in time, so that book shows a title card\./.test(await st(q)), await st(q));
        check("when the cover arrives, the image is drawn again with it", await says(q, "#share-status", /All 3 covers in this image embedded/, 12000), await st(q));
        await q.context().close();
      })(),
      (async () => {
        const [q] = await coverPage(three({ "Cover URL": "https://slow.test/3.png", "Found cover": "https://good.test/3.png" }));
        await q.click("#wrap-open");
        await ready(q, "#share-dl", 16000);
        check("a cover that never answers gives way to the Found cover", await says(q, "#share-status", /1 cover uses a different image/, 16000), await st(q));
        await q.context().close();
      })(),
      (async () => {
        const [q] = await coverPage(three({ "Cover URL": "https://slow.test/3.png" }));
        await q.evaluate(() => [...document.querySelectorAll("button.book")].find(b => /Held Up/.test(b.getAttribute("aria-label"))).click());
        await q.waitForTimeout(300); await q.click("#bookm-card");
        const ms = await ready(q, "#card-dl", 16000);
        check("a book card goes ahead without a cover that never answers, and says so", ms < 15000 && /The cover is still loading, so the card shows a title card for now\./.test(await q.textContent("#card-status")) && (await q.evaluate(() => document.querySelector("#card-blocked").hidden)), `${ms} ms; ${await q.textContent("#card-status")}`);
        check("then says its host isn't answering, and offers another image", (await says(q, "#card-blocked-msg", /This cover’s host isn’t answering, so the card shows a title card instead\./, 16000)) && !(await q.evaluate(() => document.querySelector("#card-blocked").hidden)), await q.textContent("#card-blocked-msg"));
        await q.context().close();
      })(),
      (async () => {
        const [q] = await coverPage(log(Array.from({ length: 30 }, (_, i) => ({ Title: `Bare ${i + 1}`, Author: `Writer ${i + 1}`, "End date": `2025-01-${String(i + 1).padStart(2, "0")}` }))));
        await q.click("#set-open");
        await q.evaluate(() => [...document.querySelectorAll("#setm .tog")].find(x => x.querySelector("b").textContent === "Look up covers").querySelector("input").click());
        await q.keyboard.press("Escape"); await q.waitForTimeout(300);
        await q.click("#wrap-open");
        const ms = await ready(q, "#share-dl", 25000);
        check("an image waits no more than about 10 seconds for a cover lookup under way", ms < 15000 && /covers are still loading/.test(await st(q)), `${ms} ms; ${await st(q)}`);
        await q.context().close();
      })()
    ]);

    // planning long cards
    const review = Array.from({ length: 100 }, (_, i) => `This is sentence number ${i} about the book, with a clause; and more.`).join(" ");
    let [q] = await coverPage(log([{ Title: "Long", Author: "Hale, Ann", "End date": "2025-01-10", "Freeform thoughts": review }]), { init: () => { const m = CanvasRenderingContext2D.prototype.measureText; window.__n = 0; CanvasRenderingContext2D.prototype.measureText = function (t) { window.__n++; return m.call(this, t); }; } });
    await q.click("button.book"); await q.waitForTimeout(300); await q.click("#bookm-card");
    await ready(q, "#card-zip", 30000);
    const n = await q.evaluate(() => { const c = document.querySelectorAll("#card-thumbs img").length; return [c, window.__n]; });
    check("a long review's cards are planned without measuring the same words over and over", n[0] >= 5 && n[1] < 60000, `${n[0]} cards, ${n[1]} measurements`);
    await q.context().close();

    // ZIP names
    q = (await coverPage(log([{ Title: "Les Misérables", Author: "Hugo, Victor", "End date": "2025-01-10", "Freeform thoughts": review }])))[0];
    await q.click("button.book"); await q.waitForTimeout(300); await q.click("#bookm-card");
    await ready(q, "#card-zip", 30000);
    const [dz] = await Promise.all([q.waitForEvent("download"), q.evaluate(() => document.querySelector("#card-zip").click())]);
    const z = require("fs").readFileSync(await dz.path()), cd = z.indexOf(Buffer.from([0x50, 0x4b, 1, 2]));
    check("a ZIP says its file names are UTF-8, so accents survive", (z.readUInt16LE(6) & 0x800) && (z.readUInt16LE(cd + 8) & 0x800) && z.includes(Buffer.from("misérables")), `${z.readUInt16LE(6)}, ${z.readUInt16LE(cd + 8)}`);
    await q.context().close();

    // "(latest)"
    const latest = async rows => {
      const [pg] = await coverPage(log([{ Title: "Now", Author: "Poe, Tess", Status: "Reading" }, ...rows]));
      await pg.evaluate(() => [...document.querySelectorAll("button.book")].find(b => /^Now/.test(b.getAttribute("aria-label"))).click());
      await pg.waitForTimeout(300); await pg.click("#bookm-card"); await pg.waitForTimeout(500);
      const o = await pg.$$eval("#c-prev option", os => os.map(x => x.textContent).slice(1));
      await pg.context().close();
      return o;
    };
    const dated = { Title: "Dated", Author: "Hale, Ann", "End date": "2025-12-20" }, undated = { Title: "Undated", Author: "Okoro, Bea", "Month read": "December", "Year read": 2025 };
    let o = await latest([dated, undated]);
    check("“(latest)” isn't given to a book with only a month when another was finished that month", o.length === 2 && !o.some(x => /\(latest\)/.test(x)), show(o));
    o = await latest([{ ...dated, "End date": "2025-11-20" }, undated]);
    check("it is when that month has no other", /^Undated.*\(latest\)$/.test(o[0]), show(o));
    o = await latest([dated, { ...undated, "Month read": "November" }]);
    check("and a dated book in a later month still has it", /^Dated.*\(latest\)$/.test(o[0]), show(o));

    // the footer's list, Settings' timer, and small slips
    q = (await coverPage(log([{ Title: "Pinned", "End date": "2025-01-10", Rating: 5 }, { Title: "Zero", Author: "Hale, Ann", "End date": "2025-01-11", Series: "Roads", "Series #": 0 }, { Title: "Half", Author: "Hale, Ann", "End date": "2025-01-12", Series: "Roads", "Series #": 0.5 }, { Title: "One and a Half", Author: "Hale, Ann", "End date": "2025-01-13", Series: "Roads", "Series #": 1.5 }]), { init: () => { const s = window.setInterval, c = window.clearInterval; window.__on = new Set(); window.setInterval = (f, ms) => { const id = s(f, ms); if (ms === 1000) window.__on.add(id); return id; }; window.clearInterval = id => { window.__on.delete(id); c(id); }; } }))[0];
    check("a book with no author is announced by its title alone", await q.evaluate(() => [...document.querySelectorAll("button.book")].some(b => /^Pinned, rated 5\. Open details$/.test(b.getAttribute("aria-label")))), await q.evaluate(() => document.querySelector("button.book").getAttribute("aria-label")));
    const list = await q.$$eval("#main ul.list li", ls => ls.map(l => l.innerText.replace(/\s+/g, " ")));
    check("series numbers 0.5 and 1.5 aren't shown as a run", list.some(x => /books 0, 0\.5, 1\.5 /.test(x)), show(list));
    await q.evaluate(() => [...document.querySelectorAll("button.book")].find(b => /^Pinned/.test(b.getAttribute("aria-label"))).click()); await q.waitForTimeout(300);
    check("and its details have no empty button", await q.evaluate(() => ![...document.querySelectorAll("#bookm-body button")].some(b => !b.textContent.trim() && !b.getAttribute("aria-label"))), "");
    await q.evaluate(() => { const i = document.querySelector("#bookm-body .fix input[type=url]"); i.value = "https://good.test/9.png"; i.dispatchEvent(new Event("change")); }); await q.waitForTimeout(400);
    await q.keyboard.press("Escape"); await q.waitForTimeout(400);
    await q.evaluate(() => { const b = document.querySelector("#foot [data-picklist]"); b.focus(); b.click(); });
    const held = [];
    for (let i = 0; i < 5; i++) { held.push(await q.evaluate(() => document.activeElement?.textContent)); await q.waitForTimeout(1000); }
    check("“Show which” in the footer keeps focus", held.every(x => x === "Hide"), show(held));
    await q.evaluate(() => (location.hash = "2025-jan")); await q.waitForTimeout(400);
    check("series number 0 has its badge on a month's shelf", (await q.$$eval("#main .badge", bs => bs.map(b => b.textContent))).includes("Roads #0"), show(await q.$$eval("#main .badge", bs => bs.map(b => b.textContent))));
    await q.click("#set-open"); await q.waitForTimeout(300);
    const on = await q.evaluate(() => window.__on.size);
    await q.keyboard.press("Escape"); await q.waitForTimeout(1500);
    check("Settings' timer stops when Settings closes", on === 1 && (await q.evaluate(() => window.__on.size)) === 0, `${on} → ${await q.evaluate(() => window.__on.size)}`);
    await q.context().close();
    const days = [];
    for (const timezoneId of ["Pacific/Kiritimati", "Pacific/Pago_Pago"]) { // one of them is always on another day than UTC
      const [pg] = await coverPage(three({ "Found cover": "https://good.test/3.png" }), { timezoneId, init: () => Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { window.__copied = t; } } }) });
      await pg.click("#set-open"); await pg.waitForTimeout(300);
      await pg.evaluate(() => document.querySelector("#cf-copy").click()); await pg.waitForTimeout(200);
      days.push(await pg.evaluate(() => { const d = new Date(), p = n => String(n).padStart(2, "0"); return [window.__copied.split("\n")[0].split("\t").pop(), `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`]; }));
      await pg.context().close();
    }
    check("copied Found covers carry the reader's own date", days.every(([a, b]) => a === b), show(days));
  }

  console.log("\nCover grids: rows shared out evenly, in order, with nothing past the margins");
  {
    const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    pg.on("pageerror", e => check("no errors on the page", false, e.message));
    await pg.addInitScript(() => {
      window.__at = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...r) { if (this.canvas.id === "share-canvas") window.__at.push([String(t), x, y, x + this.measureText(t).width]); return f.call(this, t, x, y, ...r); };
    });
    await pg.route(/^https?:\/\//, r => r.abort());
    await pg.goto("file://" + HTML);
    // months of 7, 13, 15, and 16 books, best rated first; each title starts with a word of its own, with enough after it to wrap
    const counts = { jan: 7, feb: 13, mar: 15, apr: 16 };
    const log = Object.values(counts).flatMap((n, m) => Array.from({ length: n }, (_, i) => [`Book${i + 1} of the Long Winter Road Home`, "Hale, Ann", "Finished", `2025-0${m + 1}-01`, `2025-0${m + 1}-${String(i + 1).padStart(2, "0")}`, 5 - i / 4]));
    await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([["Title", "Author", "Status", "Start date", "End date", "Rating"], ...log])) });
    await pg.waitForTimeout(700);
    // the books in each row, by number: a title's first line is drawn on its title card, then again under its cover
    const rows = async n => {
      const at = await pg.evaluate(() => window.__at.slice()), byY = new Map();
      for (let i = 1; i <= n; i++) {
        const t = at.filter(a => a[0].split(" ")[0] === `Book${i}`).pop();
        if (!t) return `Book${i} is missing`;
        const y = Math.round(t[2]);
        byY.set(y, [...(byY.get(y) || []), [t[1], i]]);
      }
      return [...byY].sort((a, b) => a[0] - b[0]).map(([, r]) => r.sort((a, b) => a[0] - b[0]).map(x => x[1]));
    };
    for (const [m, n] of Object.entries(counts)) {
      await month(pg, `2025-${m}`);
      await pg.evaluate(() => (window.__at = []));
      await pg.click("#share-open"); await shareReady(pg);
      for (const mode of ["wrapped", "single"]) {
        await pg.evaluate(() => (window.__at = []));
        await pg.$eval(`input[name=smode][value=${mode === "wrapped" ? "single" : "wrapped"}]`, i => i.click()); await shareReady(pg);
        await pg.evaluate(() => (window.__at = []));
        await pg.$eval(`input[name=smode][value=${mode}]`, i => i.click()); await shareReady(pg);
        const r = await rows(n), what = `${n} books, ${mode === "wrapped" ? "in the set" : "on one image"}`,
          lens = Array.isArray(r) ? r.map(x => x.length) : [];
        check(`${what}: rows differ by one book at most, in rating order`, lens.length > 0 && Math.max(...lens) - Math.min(...lens) <= 1 && show(r.flat()) === show(Array.from({ length: n }, (_, i) => i + 1)), show(r));
        if (n === 15) check(`${what}: three rows of five`, show(lens) === "[5,5,5]", show(lens));
        const pad = mode === "wrapped" ? 72 : 68, over = await pg.evaluate(pad => window.__at.filter(a => a[1] >= pad && a[1] < 1000 && a[3] > 1080 - pad + 1 && !/Shelfprint/.test(a[0])).map(a => a[0]), pad);
        check(`${what}: no title runs past the margin`, !over.length, show(over));
      }
      await closeShare(pg);
    }
    // full months: 18 on one image; more go over two, and the higher rated never have smaller covers. A cover's width
    // is told by its rating's diamonds and its title's type, so the type is compared here.
    await pg.addInitScript(() => {
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { if (this.canvas.id === "share-canvas") (window.__type ||= []).push([String(t), parseFloat(this.font.match(/([\d.]+)px/)[1])]); return f.call(this, t, ...r); };
    });
    for (const [n, want, long] of [[18, [18]], [19, [9, 10]], [21, [10, 11]], [22, [10, 12]], [21, [10, 11], true], [40, [12, 14, 14]]]) {
      await pg.goto("about:blank"); await pg.goto("file://" + HTML);
      const bs = Array.from({ length: n }, (_, i) => [`Book${i + 1} of the ${long && i < 10 ? "Extraordinarily Disappointing Circumstances Surrounding" : "Road"}`, "Hale, Ann", "Finished", "2025-06-01", `2025-06-${String(1 + (i % 28)).padStart(2, "0")}`, 5 - i / 10]);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([["Title", "Author", "Status", "Start date", "End date", "Rating"], ...bs])) });
      await pg.waitForTimeout(700);
      await month(pg, "2025-jun"); await pg.click("#share-open"); await shareReady(pg);
      await pg.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(pg);
      const seen = [], type = [];
      for (let k = 0; k < want.length; k++) {
        await pg.evaluate(() => (window.__type = []));
        if (k) await pg.click("#w-next"); else await pg.$eval("input[name=smode][value=wrapped]", i => i.click());
        await shareReady(pg);
        const t = (await pg.evaluate(() => window.__type)).filter(x => /^Book\d/.test(x[0]));
        seen.push([...new Set(t.map(x => +x[0].match(/\d+/)[0]))].sort((a, b) => a - b));
        type.push(t[t.length - 1][1]);
      }
      const what = `${n} books${long ? ", the best rated with long titles" : ""}`;
      check(`${what}: ${want.join(", then ")} on ${want.length === 1 ? "one image" : "each image"}, highest rated first`, show(seen.map(x => x.length)) === show(want) && show(seen.flat()) === show(Array.from({ length: n }, (_, i) => i + 1)), show(seen));
      if (want.length > 1) check(`${what}: covers are never larger on a later image`, type.every((s, i) => !i || s <= type[i - 1]), show(type));
      await closeShare(pg);
    }
    await pg.context().close();
  }

  // one book logged three times, with only a title, an author, and an end date: a chosen cover belongs to all three
  {
    const svg = c => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${c}"/></svg>`;
    const OLD = "https://covers.openlibrary.org/b/id/77-L.jpg", MINE = "https://covers.test/mine.svg", T = "Say It Again";
    const open = async (head, rows) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, rt => {
        const h = new URL(rt.request().url()).hostname, headers = { "Access-Control-Allow-Origin": "*" };
        if (h === "openlibrary.org") return rt.fulfill({ status: 200, headers, contentType: "application/json", body: JSON.stringify({ docs: [{ title: T, author_name: ["Ann Hale"], cover_i: 77 }] }) });
        if (h === "covers.openlibrary.org" || h === "covers.test") return rt.fulfill({ status: 200, headers, contentType: "image/svg+xml", body: svg(h === "covers.test" ? "#0000ff" : "#ff0000") });
        return rt.abort();
      });
      await pg.addInitScript(() => localStorage.getItem("wrapup:settings") || localStorage.setItem("wrapup:settings", JSON.stringify({ coverUrls: true, coverLookup: true, googleBooks: false, exportProxy: false, webFont: false })));
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([head, ...rows])) });
      return pg;
    };
    // the cover each entry shows in the year's gallery, in reading order
    const shown = pg => pg.evaluate(T => Object.values(Object.fromEntries([...document.querySelectorAll("#main button.book")].filter(x => x.getAttribute("aria-label").startsWith(T)).map(x => [x.dataset.id, x.querySelector("img")?.src || ""]))), T);
    const until = async (pg, want) => { for (let i = 0; i < 60 && show(await shown(pg)) !== show(want); i++) await pg.waitForTimeout(200); return shown(pg); };
    const openFirst = pg => pg.evaluate(T => [...document.querySelectorAll("#main button.book")].find(x => x.getAttribute("aria-label").startsWith(T)).click(), T);
    const paste = async pg => { await openFirst(pg); await pg.fill("#bookm .fix input[type=url]", MINE); await pg.dispatchEvent("#bookm .fix input[type=url]", "change"); };
    // how much of the month's image is each cover's color: [the looked-up cover, the chosen one]
    const colors = async pg => {
      await pg.click("#share-open"); await shareReady(pg);
      await pg.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(pg);
      const r = await pg.$eval("#share-canvas", c => {
        const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let red = 0, blue = 0;
        for (let i = 0; i < d.length; i += 4) { if (d[i] > 240 && d[i + 1] < 15 && d[i + 2] < 15) red++; if (d[i] < 15 && d[i + 1] < 15 && d[i + 2] > 240) blue++; }
        return [red, blue];
      });
      await closeShare(pg);
      return r;
    };
    const DATES = ["2025-02-14", "2025-04-26", "2025-04-28"];
    let pg = await open(["Title", "Author", "Date finished"], DATES.map(d => [T, "Ann Hale", d]));
    check("a book logged three times shows its looked-up cover on each entry", show(await until(pg, [OLD, OLD, OLD])) === show([OLD, OLD, OLD]), show(await shown(pg)));
    await month(pg, "2025-apr");
    const c0 = await colors(pg);
    check("  and in the month's image", c0[0] > 1000 && !c0[1], show(c0));
    await paste(pg); await pg.keyboard.press("Escape");
    check("pasting a cover on one entry changes the month's other entry at once", show(await until(pg, [MINE, MINE])) === show([MINE, MINE]), show(await shown(pg)));
    const c1 = await colors(pg);
    check("  and both in the month's image, with none of the old cover left", c1[1] > 1000 && !c1[0], show(c1));
    await openFirst(pg); await pg.click("#bookm [data-unpin]"); await pg.keyboard.press("Escape");
    check("going back to the original cover changes them all back", show(await until(pg, [OLD, OLD])) === show([OLD, OLD]), show(await shown(pg)));
    await pg.context().close();

    pg = await open(["Title", "Author", "Date finished"], DATES.map(d => [T, "Ann Hale", d]));
    await until(pg, [OLD, OLD, OLD]); await paste(pg); await pg.keyboard.press("Escape");
    check("on the year, all three entries change at once", show(await until(pg, [MINE, MINE, MINE])) === show([MINE, MINE, MINE]), show(await shown(pg)));
    await pg.context().close();

    pg = await open(["Title", "Author", "Date finished", "Record ID"], DATES.map((d, i) => [T, "Ann Hale", d, `r-${i}`]));
    await until(pg, [OLD, OLD, OLD]); await paste(pg); await pg.keyboard.press("Escape"); await pg.waitForTimeout(800);
    const ids = await shown(pg);
    check("entries with their own Record IDs still keep their own covers", ids.filter(u => u === MINE).length === 1 && ids.filter(u => u === OLD).length === 2, show(ids));
    await pg.context().close();
  }

  // covers that show on the page but can't be copied into an image
  {
    console.log("\nCovers a site won't let into an image");
    const svg = c => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${c}"/></svg>`;
    // shows.test shows its images on the page and never lets them be copied; open.test allows both. The fallback works, or refuses.
    const open = async (rows, { on = false, refuses = false, pins = {} } = {}) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.asked = [];
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, r => {
        const u = new URL(r.request().url()), cors = { "access-control-allow-origin": "*" }, ok = (c, headers) => r.fulfill({ status: 200, contentType: "image/svg+xml", headers, body: svg(c) });
        pg.asked.push(u.href);
        if (u.hostname === "images.weserv.nl") return refuses && /shows\.test/.test(u.search) ? r.fulfill({ status: 403, headers: cors, body: "" }) : ok("#00ff00", cors);
        if (u.hostname === "open.test" || u.hostname === "m.media-amazon.com") return ok("#0000ff", cors);
        if (u.hostname === "shows.test") return u.searchParams.has("share") ? r.abort() : ok("#ff0000", {});
        return r.abort();
      });
      await pg.addInitScript(([on, pins]) => {
        localStorage.setItem("wrapup:settings", JSON.stringify({ coverUrls: true, coverLookup: false, googleBooks: false, exportProxy: on, webFont: false }));
        localStorage.setItem("wrapup:settings-seen", "1");
        for (const k in pins) localStorage.setItem("wrapup-cover:" + k + ":pin", pins[k]);
      }, [on, pins]);
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([["Title", "Author", "Status", "End date", "Cover URL", "Found cover"], ...rows])) });
      await pg.waitForTimeout(800);
      return pg;
    };
    const row = (t, d, url = "", found = "") => [t, "Hale, Ann", "Finished", `2025-03-${d}`, url, found];
    const said = pg => pg.textContent("#share-status");
    const oneImage = async pg => { await pg.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(pg); return said(pg); };
    const year = async pg => { await pg.click("#wrap-open"); await shareReady(pg); return said(pg); };
    const monthSet = async pg => { await month(pg, "2025-mar"); await pg.click("#share-open"); await shareReady(pg); return said(pg); };
    const LOGB = [row("Fine Book", "01", "https://open.test/1.png"), row("Shut Door", "02", "https://shows.test/2.png"), row("Locked Gate", "03", "https://shows.test/3.png"), row("Bare Book", "04")];
    const why = /2 books show title cards, because shows\.test wouldn't let their covers be copied into an image: (Shut Door and Locked Gate|Locked Gate and Shut Door)\./;

    let pg = await open(LOGB);
    for (const [name, go] of [["My Year in Books", year], ["  the year's one image", oneImage]]) {
      const t = await go(pg);
      check(`${name} names the books a site won't let in, and the site`, why.test(t), t);
      check("  says the fallback in Settings may fix it, when it's off", /The share-image fallback in Settings may fix that, or use a cover link from another site\./.test(t) && !/refused/.test(t), t);
      check("  and counts a book with no cover apart from them", /1 book shows a title card: no cover is set up yet\./.test(t), t);
    }
    await closeShare(pg);
    const tm = await monthSet(pg);
    check("My Month in Books says the same", why.test(tm) && /1 book shows a title card: no cover is set up yet\./.test(tm), tm);
    await closeShare(pg);
    await pg.locator("#main button.book[aria-label^='Shut Door']").first().click(); await pg.waitForTimeout(300);
    const dt = await pg.textContent("#bookm");
    check("the book's details say it too, once an image has been made", /shows\.test wouldn't let this cover be copied into an image, so images use a title card instead\./.test(dt), dt);
    await pg.keyboard.press("Escape"); await pg.locator("#main button.book[aria-label^='Fine Book']").first().click(); await pg.waitForTimeout(300);
    check("  and not for a cover that made it in", !/wouldn't let/.test(await pg.textContent("#bookm")), await pg.textContent("#bookm"));
    await pg.context().close();

    pg = await open(LOGB, { on: true });
    let t = await year(pg);
    check("with the fallback on and working, those covers are in", !/wouldn't let|refused/.test(t) && /1 book shows a title card: no cover/.test(t), t);
    await pg.context().close();

    pg = await open(LOGB, { on: true, refuses: true });
    t = await year(pg);
    check("with the fallback on and refused, it says so and suggests another site", why.test(t) && /The share-image fallback was refused too\. A cover link from another site should work\./.test(t) && !/in Settings/.test(t), t);
    await pg.context().close();

    // a cover chosen on the page, from a site that won't be copied, and another link in the sheet
    const PIN = { "shut door|ann hale": "https://shows.test/mine.png" };
    for (const [what, r] of [["Cover URL", row("Shut Door", "02", "https://open.test/sheet.png")], ["Found cover", row("Shut Door", "02", "", "https://open.test/sheet.png")]]) {
      pg = await open([row("Fine Book", "01", "https://open.test/1.png"), r], { on: true, refuses: true, pins: PIN });
      check(`the page shows the chosen cover, not the sheet's ${what}`, (await pg.$eval("#main button.book[aria-label^='Shut Door'] img", i => i.src)) === "https://shows.test/mine.png", "");
      t = await year(pg);
      check(`  an image uses the sheet's ${what} when the chosen one is refused, and says so`, /1 cover uses a different image than the one you chose, because that one couldn't be copied from shows\.test: Shut Door\./.test(t) && !/title card/.test(t), t);
      await closeShare(pg);
      await pg.locator("#main button.book[aria-label^='Shut Door']").first().click(); await pg.waitForTimeout(300);
      const d = await pg.textContent("#bookm");
      check("  the details say images use the sheet's cover", /so images use the cover in your sheet instead\./.test(d), d);
      await pg.context().close();
    }
    // on a book card, trying the chosen cover through the proxy never passes the sheet's cover off as it
    pg = await open([row("Shut Door", "02", "https://open.test/sheet.png")], { refuses: true, pins: PIN });
    await openAnyCard(pg, "Shut Door");
    check("a book card says another cover is in use", /Your custom cover can’t be included/.test(await pg.textContent("#card-blocked-msg")), await pg.textContent("#card-blocked-msg"));
    await pg.click("#card-proxy"); await pg.waitForTimeout(600);
    check("  and when the proxy is refused too, says so", /That didn’t work either/.test(await pg.textContent("#card-status")) && !pg.asked.some(u => /weserv.*sheet\.png/.test(decodeURIComponent(u))), await pg.textContent("#card-status"));
    await pg.context().close();

    const P = "https://m.media-amazon.com/images/P/0545424933.01._SCLZZZZZZZ_.jpg";
    pg = await open([row("By Number", "01", P)]);
    await year(pg);
    const az = pg.asked.filter(u => /share=/.test(u));
    check("an Amazon link by ISBN is asked for as it is, not without its size", az.length > 0 && az.every(u => u.startsWith(P)), show(az));
    await pg.context().close();
  }

  // the list for the sheet's Found covers tab
  {
    console.log("\nCopying covers to the Found covers tab");
    const open = async (head, rows, { pins = {}, lookup = null, ms = 800 } = {}) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.asked = [];
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, async r => {
        const u = new URL(r.request().url());
        if (u.hostname === "openlibrary.org") { pg.asked.push(u.searchParams.get("title")); if (lookup) return lookup(r, pg); }
        return r.abort();
      });
      await pg.addInitScript(([pins, on]) => {
        if (!localStorage.getItem("wrapup:settings")) localStorage.setItem("wrapup:settings", JSON.stringify({ coverUrls: true, coverLookup: on, googleBooks: false, exportProxy: false, webFont: false }));
        for (const k in pins) localStorage.setItem("wrapup-cover:" + k + ":pin", pins[k]);
        window.__copied = null;
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async t => { window.__copied = t; } } });
      }, [pins, !!lookup]);
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([head, ...rows])) });
      await pg.waitForTimeout(ms);
      return pg;
    };
    // pasted text, as a spreadsheet reads it: a cell that starts with a quotation mark runs to its closing one
    const cells = t => t.split("\n").map(l => l.split("\t").map(v => (v.startsWith('"') ? v.slice(1, v.lastIndexOf('"')).replace(/""/g, '"') : v)));
    const copy = async pg => {
      await pg.click("#set-open"); await pg.evaluate(() => { document.querySelector("#setm details.advanced").open = true; });
      await pg.click("#cf-copy"); await pg.waitForTimeout(150);
      return [cells(await pg.evaluate(() => window.__copied)), (await pg.textContent("#setm details.advanced")).replace(/\s+/g, " ")];
    };
    // the template's own rule: the lowest row with this Record ID; otherwise the lowest with this title and no other ID
    const norm = s => s.trim().replace(/ +/g, " ").toLowerCase();
    const found = (tab, title, id = "") => (id && tab.filter(r => r[0] === id && r[2]).pop() || tab.filter(r => norm(r[1]) === norm(title) && r[2] && (!r[0] || r[0] === id)).pop() || [])[2] || "";
    const HF = ["Title", "Author", "Status", "End date", "Record ID", "Cover URL", "Found cover"];
    const r = (t, a, d, id = "", url = "", fc = "") => [t, a, "Finished", `2025-03-${d}`, id, url, fc];
    const c = n => `https://x.test/${n}.png`;
    const BOOKS = [r("Has Its Own", "A, One", "01", "", c("own")), r("First", "A, One", "02"), r("No Cover", "A, One", "03"), r("Again", "B, Two", "04"), r("Twin", "C, Three", "05"), r("Twin", "D, Four", "06"),
      r("Edition", "E, Five", "07", "id-1"), r("Edition", "E, Five", "08", "id-2"), r("Again", "B, Two", "09"), r('"Q" Is for Quote', "F, Six", "10"), r("After Q", "F, Six", "11"), r("Kept", "G, Seven", "12", "", c("old")), r("Last", "H, Eight", "13")];
    const PINS = { "first|one a": c("f"), "again|two b": c("g"), "twin|three c": c("t1"), "twin|four d": c("t2"), "id:id-1": c("e1"), "id:id-2": c("e2"), "q is for quote|six f": c("q"), "after q|six f": c("aq"), "kept|seven g": c("new"), "last|eight h": c("l") };
    let pg = await open(HF, BOOKS, { pins: PINS });
    const [list, says] = await copy(pg);
    const rows = list.filter(x => x[2]);
    check("a book logged twice is in the list once", rows.filter(x => x[1] === "Again").length === 1 && /Copied covers for 7 books\./.test(says), show(rows.map(x => x[1])));
    check("the list goes on with blank rows to the end of the tab, so older rows below are cleared", list.length === 999 && list.slice(rows.length).every(x => x.every(v => !v)), list.length);
    // pasted over an older, longer list in which every link is wrong
    const tab = Array.from({ length: 999 }, (_, i) => (i < 40 ? ["", BOOKS[i % BOOKS.length][0], c("stale"), ""] : ["", "", "", ""])).map((old, i) => list[i] || old);
    const got = BOOKS.map(b => found(tab, b[0], b[4]));
    const want = ["", c("f"), "", c("g"), "", "", c("e1"), c("e2"), c("g"), c("q"), c("aq"), "", c("l")];
    check("matched as the template does, every row gets its own book's cover, never a neighbor's or an old one", show(got) === show(want), show(got));
    check("two books with the same title are left out and named", /because another book in your log has the same title and your sheet couldn't tell them apart: Twin\./.test(says), says);
    check("a chosen cover that a Cover URL would override is named", /A cover you chose isn't in the list, because the row already has a different Cover URL, which always wins: Kept\./.test(says), says);
    check("nothing is said about the column when the file has one", !/no Found cover column/.test(says), says);
    await pg.context().close();
    // the sheet, loaded again without this browser's choices
    pg = await open(HF, BOOKS.map((b, i) => [...b.slice(0, 6), want[i]]));
    const again = (await copy(pg))[0].filter(x => x[2]);
    check("loaded again with the browser's covers cleared, the same list comes back", show(again.map(x => x.slice(0, 3))) === show(rows.map(x => x.slice(0, 3))), show(again));
    await pg.context().close();
    // one of two same-titled books has a Record ID and its own row, so neither can take the other's cover
    pg = await open(HF, [r("Twin", "C, Three", "05", "tw-1"), r("Twin", "D, Four", "06")], { pins: { "id:tw-1": c("t1"), "twin|four d": c("t2") } });
    const two = (await copy(pg))[0];
    check("with a Record ID on one of them, both are listed and told apart", found(two, "Twin", "tw-1") === c("t1") && found(two, "Twin") === c("t2"), show(two.slice(0, 2)));
    await pg.context().close();

    // the footer, and Copy link, for a book logged three times in a file with three columns
    pg = await open(["Title", "Author", "Date finished"], ["2025-02-14", "2025-04-26", "2025-09-23"].map(d => ["Say It Again", "Hale, Ann", d]), { pins: { "say it again|ann hale": c("mine") } });
    await pg.waitForTimeout(2200);
    const foot = await pg.textContent("#unsaved-line");
    check("the footer counts one chosen cover for a book logged three times", /^1 cover you picked isn't in your sheet yet/.test(foot), foot);
    await pg.click("[data-picklist]");
    check("  and names it once", (await pg.$$("#unsaved-line [data-pickbook]")).length === 1, "");
    await pg.click("[data-pickbook]"); await pg.click("[data-copylink]"); await pg.waitForTimeout(150);
    check("Copy link says each row needs it", /paste into the Cover URL cell on each of its 3 rows\./.test(await pg.textContent("#bookm .savemsg")), await pg.textContent("#bookm .savemsg"));
    await pg.keyboard.press("Escape");
    check("a file with no Found cover column is told so", /Your file has no Found cover column/.test((await copy(pg))[1]), "");
    await pg.context().close();

    // one lookup for a book, however many entries it has; if it fails, all of them are tried again
    const THREE = ["02", "04", "09"].map(m => ["Say It Again", "Hale, Ann", `2025-${m}-14`]);
    const answer = (rt, docs) => rt.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ docs }) });
    const hit = [{ title: "Say It Again", author_name: ["Ann Hale"], cover_i: 77 }];
    pg = await open(["Title", "Author", "Date finished"], THREE, { lookup: rt => answer(rt, hit), ms: 3500 });
    check("a book logged three times is searched for once", pg.asked.length === 1, show(pg.asked));
    await pg.context().close();
    let fails = 2; // the two searches for a book, by title and author and by title
    pg = await open(["Title", "Author", "Date finished"], THREE, { lookup: rt => (fails-- > 0 ? rt.fulfill({ status: 500, headers: { "access-control-allow-origin": "*" }, body: "" }) : answer(rt, hit)), ms: 3000 });
    const before = pg.asked.length;
    await pg.route("https://covers.openlibrary.org/**", rt => rt.fulfill({ status: 200, contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"></svg>' }));
    const all = await pg.waitForFunction(() => { const bs = [...document.querySelectorAll("#main button.book[aria-label^='Say It Again']")]; return bs.length >= 3 && bs.every(b => b.querySelector("img")); }, null, { timeout: 20000 }).then(() => true, () => false);
    check("when the search fails, every entry gets the cover once it works", all && before === 2 && pg.asked.length === 3, `${before}, ${pg.asked.length}, ${all}`);
    await pg.context().close();
  }

  // books without a rating: in reading order, unranked, and with no room kept for ratings
  {
    console.log("\nBooks without a rating");
    const HU = ["Title", "Author", "Status", "End date", "Month read", "Year read", "Rating", "Series", "Series #", "Form", "Plot", "Prose", "Matrix Average"];
    const r = (t, end, rating = "", o = {}) => [t, "Hale, Ann", "Finished", end, o.m || "", o.y || "", rating, o.s || "", o.n || "", o.s ? "Manga" : "", o.avg || "", o.avg || "", o.avg || ""];
    const open = async rows => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, x => x.abort());
      await pg.addInitScript(() => {
        window.__t = [];
        const f = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (this.canvas.id === "share-canvas") window.__t.push([String(t), a[0], a[1], parseFloat(this.font.match(/([\d.]+)px/)[1])]); return f.call(this, t, ...a); };
      });
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HU, ...rows])) });
      await pg.waitForTimeout(700);
      return pg;
    };
    const shelf = pg => pg.$$eval("#main .shelf button.book", bs => bs.map(b => [b.getAttribute("aria-label").split(" by ")[0], b.querySelector(".rank")?.textContent || ""]));
    const draw = async (pg, act) => { await pg.evaluate(() => (window.__t = [])); await act(); await shareReady(pg); return pg.evaluate(() => window.__t); };
    // the order books are drawn in: each title is on its title card first
    const order = (t, names) => [...new Set(t.map(x => x[0]).filter(x => names.includes(x)))];
    const single = pg => draw(pg, () => pg.$eval("input[name=smode][value=single]", i => i.click()));
    const wrapped = pg => draw(pg, () => pg.$eval("input[name=smode][value=wrapped]", i => i.click()));
    const note = pg => pg.textContent("#share-status");

    // a month with no ratings; one book has only a matrix average, two only a month, and two were finished on one day
    const NONE = [r("Apple", "2025-03-20"), r("Mango", "2025-03-02"), r("Zebra", "2025-03-01"), r("Quince", "", "", { m: "March", y: 2025 }), r("Birch", "", "", { m: "March", y: 2025 }), r("Kiwi", "2025-03-10", "", { avg: 5 }), r("Delta", "2025-03-10")];
    const READ = ["Zebra", "Mango", "Delta", "Kiwi", "Apple", "Birch", "Quince"];
    let pg = await open(NONE);
    await month(pg, "2025-mar");
    let s = await shelf(pg);
    check("a month with no ratings is in reading order, then books with only a month, by title", show(s.map(x => x[0])) === show(READ), show(s));
    check("  with no rank numbers", s.every(x => !x[1]), show(s));
    check("  and the page says what the order is", /In the order you finished them\./.test(await pg.textContent("#main")), "");
    await pg.click("#share-open"); await shareReady(pg);
    await single(pg); // the dialog opens on the set, so go away and back to draw it again
    let t = await wrapped(pg);
    check("My Month in Books' shelf has the same order", show(order(t, READ)) === show(READ), show(order(t, READ)));
    t = await single(pg);
    check("the single image has the same order", show(order(t, READ)) === show(READ), show(order(t, READ)));
    check("  and Rank numbers is off", await pg.$eval("#s-ranks", i => i.disabled), "enabled");
    t = await draw(pg, () => pg.$eval("#s-ranks", i => { i.disabled = false; i.click(); }));
    check("  and when it was already ticked, no numbers are drawn and the note says why", !t.some(x => /^[1-7]$/.test(x[0])) && /Rank numbers are off: none of these books has a rating\./.test(await note(pg)), await note(pg));
    await pg.context().close();

    // some rated: those first, as before, then the rest in reading order
    pg = await open([...NONE, r("Ybor", "2025-03-28", 3), r("Xenia", "2025-03-29", 5)]);
    await month(pg, "2025-mar");
    s = await shelf(pg);
    check("rated books come first, with their ranks; the rest follow in reading order, with none", show(s) === show([["Xenia", "1"], ["Ybor", "2"], ...READ.map(x => [x, ""])]), show(s));
    await pg.click("#share-open"); await shareReady(pg); await single(pg);
    t = await draw(pg, () => pg.$eval("#s-ranks", i => i.click()));
    check("  in the single image too", show(t.map(x => x[0]).filter(x => /^\d$/.test(x))) === show(["1", "2"]), show(t.map(x => x[0]).filter(x => /^\d$/.test(x))));
    await pg.context().close();

    // a stack of unrated volumes sits where its first one was finished
    pg = await open([r("Tide 2", "2025-03-09", "", { s: "Tide", n: 2 }), r("Tide 1", "2025-03-05", "", { s: "Tide", n: 1 }), r("Alder", "2025-03-07"), r("Yew", "2025-03-02")]);
    await month(pg, "2025-mar"); await pg.click("#share-open"); await shareReady(pg);
    t = await single(pg);
    const at = x => t.find(y => y[0] === x)?.[1] ?? -1;
    check("a stack of unrated volumes sits where the first of them was finished", at("Yew") < at("Tide") && at("Tide") < at("Alder") && at("Yew") >= 0, show([at("Yew"), at("Tide"), at("Alder")]));
    await pg.context().close();

    // a year: month by month, and not called a top 20
    const YEAR = Array.from({ length: 24 }, (_, i) => r(`${"XWVUTSRQPONMLKJIHGFEDCBA"[i]}ook`, `2025-${String(Math.floor(i / 2) + 1).padStart(2, "0")}-${i % 2 ? "20" : "05"}`));
    YEAR.push(r("Early", "", "", { m: "January", y: 2025 }));
    const names = YEAR.map(x => x[0]), inOrder = [names[0], names[1], "Early", ...names.slice(2, 24)];
    const typeOf = ts => Math.max(...ts.filter(x => names.includes(x[0])).map(x => x[3]));
    const sizes = [];
    for (const rated of [false, true]) {
      pg = await open(rated ? YEAR.map(x => [...x.slice(0, 6), 4, ...x.slice(7)]) : YEAR);
      await pg.click("#wrap-open"); await shareReady(pg); t = await single(pg);
      if (!rated) {
        check("a year with no ratings: the single image is called First 20, and says why", t.some(x => / · FIRST 20$/.test(x[0])) && !t.some(x => /TOP 20/.test(x[0])) && /Without ratings, this shows the first books you finished, not a top 20\./.test(await note(pg)), `${show(t[0])} ${await note(pg)}`);
        check("  with the first 20 finished", show(order(t, names)) === show(inOrder.slice(0, 20)), show(order(t, names)));
      } else check("a year with ratings is still called Top 20", t.some(x => / · TOP 20$/.test(x[0])), show(t[0]));
      t = await draw(pg, () => pg.$eval("input[name=scount][value='0']", i => i.click()));
      if (!rated) check("  and All is month by month, a book with only a month last in its own", show(order(t, names)) === show(inOrder), show(order(t, names)));
      sizes.push(typeOf(t));
      await pg.context().close();
    }
    check("with no ratings, covers use the room the ratings would take", sizes[0] > sizes[1], show(sizes));
  }

  // a book read more than once: one book wherever an image chooses books, and every read in the totals
  {
    console.log("\nBooks read more than once in My Year in Books");
    const HR = ["Title", "Author", "Status", "End date", "Rating", "Page count", "Tags", "Record ID", "Genre", "Publication year"];
    const YEARS = { Again: 1950, Birch: 1900, Cedar: 2001, Dogwood: 2002 }; // Birch is the oldest book, so Standouts has a second one
    const r = (t, end, rating, pages = "", tags = "", id = "", a = "Hale, Ann") => [t, a, "Finished", end, rating, pages, tags, id, "Fiction", YEARS[t] || ""];
    const open = async (rows, init = {}) => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, x => x.abort());
      await pg.addInitScript(init => {
        for (const k in init) localStorage.setItem(k, init[k]);
        window.__t = [];
        const f = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (this.canvas.id === "share-canvas") window.__t.push(String(t)); return f.call(this, t, ...a); };
      }, init);
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([HR, ...rows])) });
      await pg.waitForTimeout(700);
      return pg;
    };
    // turns an image on if it's off, and shows it
    const image = async (pg, name) => {
      const li = pg.locator("#w-list li", { has: pg.locator(".nm", { hasText: name }) }).first();
      if (await li.locator("input").isDisabled()) return null;
      if (!(await li.locator("input").isChecked())) { await li.locator("input").check(); await shareReady(pg); }
      await pg.evaluate(() => (window.__t = []));
      await pg.locator("#w-list li", { has: pg.locator(".nm", { hasText: name }) }).first().locator(".nm").click(); await shareReady(pg);
      return pg.evaluate(() => window.__t);
    };
    const times = (t, x) => t.filter(y => y === x).length;
    const lines = (pg, sel) => pg.$$eval(sel, ls => ls.map(l => [l.querySelector("span").textContent, l.querySelector("input").value || l.querySelector("input").dataset.book]));
    const rest = ["Birch", "Cedar", "Dogwood", "Elm", "Fir"].map((t, i) => r(t, `2025-0${i + 1}-20`, i < 2 ? 5 : 4, 200 + i, "trees"));
    const reads = (n, ids) => ["2025-02-14", "2025-04-26", "2025-09-23"].slice(0, n).map((d, i) => r("Again", d, 5, 900, "loop", ids ? `a-${i + 1}` : ""));

    for (const [n, ids, mark] of [[2, false, "Read twice"], [3, false, "Read 3 times"], [3, true, "Read 3 times"]]) {
      const what = `read ${n} times${ids ? ", with a Record ID on each row" : ""}`;
      const pg = await open([...reads(n, ids), ...rest]);
      await pg.click("#wrap-open"); await shareReady(pg);
      let t = await image(pg, "My five-star reads");
      check(`${what}: My five-star reads shows it once, and says so`, times(t, "Again") === 2 && times(t, mark) === 1 && t.some(x => /Rated 5: 3 books/.test(x)), show(t)); // once on its title card, once under it
      const ls = await lines(pg, "#w-basis .w-pick-list label"), mine = ls.filter(x => /^Again/.test(x[0]));
      if (!ids) check("  the pick list has one line for it, with how often it was read", show(mine) === show([[`Again · ${mark.replace("Read", "read")}`, "again|ann hale"]]), show(mine));
      else check("  the pick list has a line for each row, with its finish date", show(mine.map(x => x[0])) === show([`finished February 14`, `finished April 26`, `finished September 23`].map(x => `Again · ${x}, 2025`)) || show(mine.map(x => x[0].replace(/, \d{4}$/, ""))) === show(["Again · finished February 14", "Again · finished April 26", "Again · finished September 23"]), show(mine));
      t = await image(pg, "The whole shelf");
      check("  The whole shelf still has every read", times(t, "Again") >= n && t.some(x => x.includes(`${5 + n} books`)), show(t));
      t = await image(pg, "Standouts");
      check("  it's the longest read, and doesn't tie with itself", !!t && t.includes("LONGEST READ") && t.includes("900 pages") && !t.some(x => /tied/i.test(x)), show(t));
      const opts = (await pg.$$eval("#w-copts select option", os => os.map(o => o.textContent))).filter(x => /^Again/.test(x));
      check("  and the pick in Standouts lists it the same way", ids ? opts.length === n && opts.every(x => /finished/.test(x)) : opts.length === 1 && opts[0].endsWith(mark.replace("Read", "read")), show(opts));
      // its own pick and its own superlative are one book
      await pg.selectOption("#w-copts select", { label: opts[opts.length - 1] }); await shareReady(pg);
      t = await image(pg, "Standouts");
      check("  picked there too, it's shown once, with the other fact under it", times(t, "LONGEST READ") === 0 && t.join(" ").includes("Also my longest read"), show(t));
      await pg.context().close();
    }

    // two different books still tie
    let pg = await open([...reads(2), r("Rival", "2025-05-05", 3, 900), ...rest]);
    await pg.click("#wrap-open"); await shareReady(pg);
    let t = await image(pg, "Standouts");
    check("two different books of one length still tie", t.includes("900 pages") && /tied/i.test(t.join(" ")) && t.join(" ").includes("Rival"), show(t));
    await pg.context().close();

    // threads: one book read three times isn't three titles, whatever its Record IDs
    const other = ["Gorse", "Holly", "Iris"].map((x, i) => r(x, `2025-06-0${i + 1}`, 3, "", "shrubs"));
    for (const ids of [false, true]) {
      pg = await open([...reads(3, ids), ...rest, ...other]);
      await pg.click("#wrap-open"); await shareReady(pg);
      t = await image(pg, "Threads of the year");
      check(`one book read three times isn't a thread of its own${ids ? ", with Record IDs" : ""}`, t.includes("trees") && t.includes("shrubs") && !t.includes("loop"), show(t));
      await pg.context().close();
    }

    // a cover link on only one of the reads is the one used
    pg = await open([...reads(3), ...rest]);
    await pg.route("https://covers.test/**", x => x.fulfill({ status: 200, contentType: "image/svg+xml", headers: { "access-control-allow-origin": "*" }, body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#00f"/></svg>' }));
    await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([[...HR, "Cover URL"], ...reads(3).map((x, i) => [...x, i === 2 ? "https://covers.test/1.svg" : ""]), ...rest.map(x => [...x, ""])])) });
    await pg.waitForTimeout(700); await pg.click("#wrap-open"); await shareReady(pg);
    t = await image(pg, "My five-star reads");
    check("when only one read's row has a cover link, that cover is shown", times(t, "Again") === 1 && t.includes("Read 3 times"), show(t)); // under the cover, and not on a title card
    await pg.context().close();

    // the year's single image: a top 20 has the book once, at its highest rating; All has every read
    {
      const many = Array.from({ length: 22 }, (_, i) => r(`Oak ${String.fromCharCode(65 + i)}`, `2025-07-${String(i + 1).padStart(2, "0")}`, 4));
      const again = [["2025-02-14", 2.25], ["2025-04-26", 5], ["2025-09-23", 3]].map(([d, n]) => r("Again", d, n));
      pg = await open([...again, ...many]);
      await pg.route("https://covers.test/**", x => x.fulfill({ status: 200, contentType: "image/svg+xml", headers: { "access-control-allow-origin": "*" }, body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="#00f"/></svg>' }));
      for (const link of [false, true]) {
        // with link: only the lowest rated read's row has one
        await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([[...HR, "Cover URL"], ...again.map((x, i) => [...x, link && !i ? "https://covers.test/1.svg" : ""]), ...many.map(x => [...x, ""])])) });
        await pg.waitForTimeout(700); await pg.click("#wrap-open"); await shareReady(pg);
        await pg.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(pg);
        await pg.evaluate(() => (window.__t = [])); await pg.$eval("#s-ranks", i => i.click()); await shareReady(pg);
        t = await pg.evaluate(() => window.__t);
        const titles = t.filter(x => /^(Again|Oak [A-Z])$/.test(x));
        if (!link) {
          check("Top 20 has a reread book once, first by its highest rating, and says how often it was read", times(t, "Again") === 2 && titles[0] === "Again" && times(t, "Read 3 times") === 1 && new Set(titles).size === 20 && t.some(x => / · TOP 20$/.test(x)), show(t));
          check("  the note says it's shown once", /Read more than once, and shown once: Again\./.test(await pg.textContent("#share-status")), await pg.textContent("#share-status"));
          check("  and the count is still of every read", t.some(x => x.startsWith("25 books")), show(t.slice(0, 4)));
          await pg.evaluate(() => (window.__t = [])); await pg.$eval("input[name=scount][value='0']", i => i.click()); await shareReady(pg);
          t = await pg.evaluate(() => window.__t);
          check("  All still has every read, with no mark", times(t, "Again") === 6 && !t.some(x => /^Read /.test(x)), show(t));
          await pg.$eval("input[name=scount][value='20']", i => i.click()); await shareReady(pg); await pg.$eval("#s-ranks", i => i.click()); await shareReady(pg);
          await closeShare(pg);
        } else check("  a cover link on another read's row is used", times(t, "Again") === 1 && times(t, "Read 3 times") === 1, show(t));
      }
      await pg.context().close();
      pg = await open([...again, ...many.slice(0, 5)]);
      await pg.click("#wrap-open"); await shareReady(pg); await pg.evaluate(() => (window.__t = [])); await pg.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(pg);
      t = await pg.evaluate(() => window.__t);
      check("a year whose books all fit isn't called a top 20 because a reread is shown once", !t.some(x => /TOP 20/.test(x)) && t.includes("Read 3 times"), show(t));
      await pg.context().close();
    }

    // picks saved before still work, and a ticked line is one pick
    pg = await open([...reads(3), ...rest], { "wrapup:featured:2025": JSON.stringify(["again|ann hale", "elm|ann hale"]) });
    await pg.click("#wrap-open"); await shareReady(pg);
    t = await image(pg, "My top picks");
    check("picks saved before this still show, with the reads marked", times(t, "Again") === 2 && t.includes("Read 3 times") && t.includes("Elm"), show(t));
    check("  and the list shows two ticked of ten", (await pg.$$("#w-basis .w-pick-list input:checked")).length === 2 && /2 of up to 10/.test(await pg.textContent("#w-basis .w-pick")), await pg.textContent("#w-basis .w-pick h4"));
    await pg.context().close();

    // a month: each read has its place on the shelf; Standouts counts the book once
    pg = await open([r("Again", "2025-03-02", 5, 900), r("Again", "2025-03-20", 5, 900), r("Again", "2025-03-28", 5, 900), r("Birch", "2025-03-09", 4, 200)]);
    await month(pg, "2025-mar"); await pg.click("#share-open"); await shareReady(pg);
    t = await image(pg, "The shelf");
    check("a month's shelf still has every read", times(t, "Again") >= 3, show(t));
    await pg.context().close();
  }

  // a year in which only some books are rated
  {
    console.log("\nA year with only a few ratings");
    const open = async rows => {
      const pg = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
      pg.on("pageerror", e => check("no errors on the page", false, e.message));
      await pg.route(/^https?:\/\//, x => x.abort());
      await pg.addInitScript(() => {
        window.__t = [];
        const f = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (this.canvas.id === "share-canvas") window.__t.push([String(t), a[0], a[1]]); return f.call(this, t, ...a); };
      });
      await pg.goto("file://" + HTML);
      await pg.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([["Title", "Author", "Status", "End date", "Rating"], ...rows])) });
      await pg.waitForTimeout(700); await pg.click("#wrap-open"); await shareReady(pg);
      return pg;
    };
    const again = async (pg, act) => { await pg.evaluate(() => (window.__t = [])); await act(); await shareReady(pg); return pg.evaluate(() => window.__t); };
    const single = pg => again(pg, () => pg.$eval("input[name=smode][value=single]", i => i.click()));
    const count = (pg, v) => again(pg, () => pg.$eval(`input[name=scount][value='${v}']`, i => i.click()));
    const words = t => t.map(x => x[0]), note = pg => pg.textContent("#share-status");
    // 24 books in reading order, the last k of them rated 4
    const log = k => Array.from({ length: 24 }, (_, i) => [`Oak ${String.fromCharCode(65 + i)}`, "Hale, Ann", "Finished", `2025-07-${String(i + 1).padStart(2, "0")}`, i >= 24 - k ? 4 : ""]);
    // how far under its cover each title is: from its title card's author (near the bottom of the cover) to the title under it
    const gaps = t => { const out = {}; t.forEach((x, i) => { if (/^Oak /.test(x[0]) && t[i + 1]?.[0] !== "ANN HALE") { const card = t.find((y, j) => t[j - 1]?.[0] === x[0] && y[0] === "ANN HALE"); if (card) out[x[0]] = Math.round(x[2] - card[2]); } }); return out; };

    for (const [k, v, want] of [[3, 20, "20 OF 24"], [3, 10, "10 OF 24"], [12, 10, "TOP 10"], [20, 20, "TOP 20"], [0, 20, "FIRST 20"]]) {
      const pg = await open(log(k)); await single(pg); if (v === 10) await count(pg, 10);
      const t = await again(pg, () => pg.$eval("#s-stats", i => i.click())), top = words(t).find(x => /MY YEAR IN BOOKS/.test(x)), says = await note(pg);
      check(`${k} of 24 rated, Top ${v}: the image says ${want}`, top === `MY YEAR IN BOOKS · ${want}`, top);
      check("  and the note explains it only when it isn't a top list", /isn't a top/.test(says) === / OF /.test(want), says);
      await pg.context().close();
    }
    let pg = await open(log(3));
    let t = await single(pg);
    check("the average says how many books it's of", words(t).some(x => /avg 4\/5 \(3 rated\)$/.test(x)), show(words(t).slice(0, 4)));
    const g = gaps(t);
    check("a row with no ratings leaves no gap for them, and a row with some keeps its titles level", g["Oak V"] === g["Oak A"] && g["Oak V"] > g["Oak L"], show(g));
    await pg.context().close();
    pg = await open(log(24)); t = await single(pg);
    check("with every book rated, the average has no count", words(t).some(x => /avg 4\/5$/.test(x)), show(words(t).slice(0, 4)));
    await pg.context().close();
    pg = await open(log(1)); t = await single(pg);
    check("with one rated, it says so", words(t).some(x => /1 rated, 4\/5$/.test(x)), show(words(t).slice(0, 4)));
    await pg.context().close();

    // My top reads goes down only when that finds something
    const five = async rows => { const pg = await open([...log(0), ...rows]); const t = await again(pg, () => pg.click("#w-next")); const n = (await pg.textContent("#w-basis")).replace(/\s+/g, " "); await pg.context().close(); return [words(t), n]; };
    const b = (t, d, r) => [t, "Roe, Sam", "Finished", `2025-${d}`, r];
    let [w, n] = await five([b("Star", "01-02", 5)]);
    check("one five-star book and nothing near it is My five-star reads, Rated 5", w.includes("My five-star reads") && w.includes("Rated 5: 1 book"), show(w.slice(0, 4)));
    [w] = await five([b("Star", "01-02", 5), b("Near", "01-05", 4.5)]);
    check("with a 4.5, it stops there", w.includes("My top reads") && w.includes("Rated 4.5 and up: 2 books, in the order I read them"), show(w.slice(0, 4)));
    [w] = await five([b("Star", "01-02", 5), b("Near", "01-05", 4)]);
    check("with a 4, it's still Rated 4 and up", w.includes("Rated 4 and up: 2 books, in the order I read them"), show(w.slice(0, 4)));
    [w, n] = await five([b("Star", "01-02", 2.25), b("Star", "03-02", 5), b("Star", "05-02", 3)]);
    check("a book rated differently each time is under its best, and the notes give each rating", w.includes("Rated 5: 1 book") && w.includes("Read 3 times") && n.includes("You rated Star 2.25, 5, and 3, in that order."), `${show(w.slice(0, 6))} ${n}`);
    [, n] = await five([b("Star", "01-02", 5), b("Star", "03-02", 5)]);
    check("  and say nothing more when the ratings are the same", !/You rated Star/.test(n), n);
  }

  await browser.close();
  console.log(failed ? `\n${failed} failed.` : "\nAll passed.");
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
