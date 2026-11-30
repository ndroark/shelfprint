// Pass D (page interface and accessibility) of the stage 4 review: a check for each finding, labeled with its ID,
// and "works" checks of what already works. Run by ../findings.js, not on its own. Uses Chromium's accessibility
// tree (D-10, D-16), so it runs in Chromium only. The books are invented or the page's own sample books. Outside
// requests are blocked.
const path = require("path");
const fs = require("fs");
const BEFORE = path.join(__dirname, "..", "out", "passD-before.html"); // a page to go Back to
const csv = rows =>
  rows.map(r => r.map(v => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(",")).join("\n");
const focusName = p =>
  p.evaluate(() => {
    const a = document.activeElement;
    if (!a || a === document.body) return "BODY";
    const where = a.closest(".modal:not([hidden])") ? `in #${a.closest(".modal").id}` : "on the page";
    return `${a.getAttribute("aria-label") || a.textContent.trim().slice(0, 40) || a.tagName} (${where})`;
  });
const inside = (p, id) => p.evaluate(id => document.querySelector("#" + id).contains(document.activeElement), id);
const filterOn = p => p.evaluate(() => /Showing only books/.test(document.querySelector("#main").textContent));
const back = async p => {
  await p.goBack({ waitUntil: "commit" }).catch(() => {});
  await p.waitForTimeout(400);
};

module.exports = async ({ browser, HTML, bug, works, pageError }) => {
  const check = (id, what, ok, got) => (id === "works" ? works(what.trim(), ok, got) : id === "-" ? pageError("Pass D", got) : bug(id, what.trim(), ok, got));
  const open = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...opts });
    const p = await ctx.newPage();
    p.on("pageerror", e => check("-", "no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + BEFORE).catch(() => {});
    await p.goto("file://" + HTML);
    return p;
  };
  const sample = async opts => {
    const p = await open(opts);
    await (opts?.hasTouch ? p.tap("#try-sample") : p.click("#try-sample"));
    await p.waitForTimeout(700);
    return p;
  };
  fs.mkdirSync(path.dirname(BEFORE), { recursive: true });
  fs.writeFileSync(BEFORE, "<p>before</p>");

  console.log("\nD-1  Focus is dropped when the page redraws");
  let p = await sample();
  await p.focus('[aria-label="Filter: London"]');
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on a chart bar filters, and focus goes to the body", (await filterOn(p)) && (await focusName(p)) === "BODY", await focusName(p));
  await p.keyboard.press("Tab");
  check("D-1", "the next Tab starts again at the top of the page", /Create My Year in Books/.test(await focusName(p)), await focusName(p));
  check("D-1", "the filter bar isn't a live region", await p.evaluate(() => [...document.querySelectorAll(".filterbar")].filter(f => /Showing only/.test(f.textContent)).every(f => !f.closest("[aria-live],[role=status],[role=alert]"))), "");
  await p.locator("text=Clear filter").focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on Clear filter: focus goes to the body", (await focusName(p)) === "BODY", await focusName(p));
  await p.locator("#tabs button", { hasText: "Feb" }).focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on a month tab: focus goes to the body", (await focusName(p)) === "BODY", await focusName(p));
  await p.locator("[data-go=year]").focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on ← All of 2025: focus goes to the body", (await focusName(p)) === "BODY", await focusName(p));

  console.log("\nD-2  The year picker changes year on the first arrow press");
  const YEARS3 = ["Title,Author,Status,End date,Rating", "A,X,Finished,2025-03-01,4", "B,X,Finished,2024-05-01,3", "C,X,Finished,2023-07-01,5"].join("\n");
  p = await open();
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(YEARS3) });
  await p.waitForTimeout(600);
  await p.focus(".yearsel");
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(300);
  const y1 = await p.textContent("#main h1"), f1 = await focusName(p);
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(300);
  check("D-2", "one ArrowDown opens 2024 and drops focus; a second can't reach 2023", y1 === "2024" && f1 === "BODY" && (await p.textContent("#main h1")) === "2024", `${y1}, ${f1}, then ${await p.textContent("#main h1")}`);

  console.log("\nD-3  Back stops undoing a filter");
  p = await sample();
  await p.click('[aria-label="Filter: London"]');
  await p.waitForTimeout(300);
  await p.locator("#tabs button", { hasText: "Jan" }).click();
  await p.waitForTimeout(300);
  await back(p);
  const a1 = await filterOn(p);
  await back(p);
  const a2 = await filterOn(p);
  check("D-3", "filter, then a month tab: Back returns to the year with the filter, and Back again leaves it on", a1 && a2 && (await p.evaluate(() => location.protocol)) === "file:" && /shelfprint/.test(p.url()), `${a1}, ${a2}, ${p.url()}`);
  await back(p);
  check("D-3", "  the third Back leaves Shelfprint, the filter never undone", /before\.html/.test(p.url()), p.url());
  p = await sample();
  await p.locator("#tabs button", { hasText: "Jan" }).click();
  await p.waitForTimeout(300);
  await p.locator("#main button.book").first().click();
  await p.waitForTimeout(300);
  await p.locator("#bookm .chip").first().click();
  await p.waitForTimeout(300);
  await p.locator("text=Show all of 2025").click();
  await p.waitForTimeout(300);
  await back(p);
  await back(p);
  await back(p);
  check("D-3", "a filter in January, then Show all of 2025: after three Backs the filter is still on", (await filterOn(p)) && /shelfprint/.test(p.url()), `${await filterOn(p)}, ${p.url()}`);
  const LOG = ["Title,Author,Status,End date,Rating,Tags", "A,X,Finished,2025-03-01,4,sea", "B,X,Finished,2025-05-01,3,sea", "C,Y,Finished,2025-07-01,5,land"].join("\n");
  p = await open();
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(LOG) });
  await p.waitForTimeout(600);
  await p.evaluate(() => window.__wrapup.setFilter("tag", "sea"));
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(LOG) });
  await p.waitForTimeout(600);
  await back(p); // nothing happens
  await p.evaluate(() => window.__wrapup.setFilter("tag", "land"));
  await p.waitForTimeout(200);
  await back(p);
  check("D-3", "filter, load a new export, Back, filter again: Back leaves Shelfprint", /before\.html/.test(p.url()), p.url());
  p = await sample();
  await p.click('[aria-label="Filter: London"]');
  await p.waitForTimeout(300);
  await p.locator("#main button.book").first().click();
  await p.waitForTimeout(300);
  await p.locator("#bookm .chip").nth(1).click();
  await p.waitForTimeout(300);
  await back(p);
  const d1 = await filterOn(p);
  await back(p);
  check("D-3", "filter, open a book, pick another tag: one Back clears both, the next does nothing", !d1 && /shelfprint/.test(p.url()), `${d1}, ${p.url()}`);

  console.log("\nD-4  The Settings dialog's Tab loop");
  p = await sample();
  await p.click("#set-open");
  await p.waitForTimeout(400);
  await p.keyboard.press("Shift+Tab");
  check("D-4", "Shift+Tab from Close stays on Close", /^Close \(in #setm\)/.test(await focusName(p)), await focusName(p));
  await p.locator("#setm summary", { hasText: "Advanced" }).focus();
  await p.keyboard.press("Tab");
  check("D-4", "Tab from Advanced (the last control showing) leaves the dialog", !(await inside(p, "setm")), await focusName(p));

  console.log("\nD-5  Parts that redraw on a timer take focus away");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await p.click("#set-open");
  await p.waitForTimeout(300);
  await p.locator("#setm-body label.tog", { hasText: "Look up covers" }).locator("input").check();
  await p.waitForTimeout(3000);
  const sum = p.locator("#setm-body .setsec summary", { hasText: "Details" });
  await sum.focus();
  const s0 = await focusName(p);
  await p.waitForTimeout(1100);
  check("D-5", "Settings: focus on Cover lookup status → Details is gone within a second", /^Details/.test(s0) && (await focusName(p)) === "BODY", `${s0} → ${await focusName(p)}`);
  await p.locator("#look-retry").focus();
  await p.waitForTimeout(1100);
  check("D-5", "Settings: the same for Try again now", (await focusName(p)) === "BODY", await focusName(p));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(900);
  await p.locator('#looktoast [data-t="off"]').focus();
  const t0 = await focusName(p);
  await p.waitForTimeout(800);
  check("D-5", "cover notice: focus on Got it, don't show this again is gone within 0.7 s", /Got it/.test(t0) && (await focusName(p)) === "BODY", `${t0} → ${await focusName(p)}`);
  const muts = await p.evaluate(() => new Promise(res => { let n = 0; const mo = new MutationObserver(m => (n += m.length)); mo.observe(document.querySelector("#looktoast"), { childList: true, subtree: true }); setTimeout(() => res(n), 3500); }));
  check("D-5", "cover notice: its live region is rewritten about every 0.7 s, text unchanged or not", muts >= 4, muts);

  console.log("\nD-6  Lookup status lines say the wrong thing");
  check("D-6", "every request failed, yet the notice says services \"asked the page to pause\"", /asked the page to pause/.test(await p.textContent("#looktoast")), await p.textContent("#looktoast"));
  await p.click("#set-open");
  await p.waitForTimeout(400);
  const stTxt = await p.textContent("#setm-body .setsec");
  const gb = await p.locator("#setm-body label.tog", { hasText: "Google Books" }).locator("input").isChecked();
  check("D-6", "with Google Books off, Settings says the page \"uses the other service meanwhile\"", !gb && /uses the other service meanwhile/.test(stTxt), `${gb} ${stTxt.slice(0, 200)}`);

  console.log("\nD-7  The cover notice covers the bottom of a phone screen");
  p = await sample({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await p.tap("text=Turn on cover lookup to see covers");
  await p.waitForTimeout(2500);
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(300);
  const cov = await p.evaluate(() => {
    const t = document.querySelector("#looktoast").getBoundingClientRect();
    const under = [...document.querySelectorAll("#foot a, #foot button")].filter(x => x.getBoundingClientRect().top >= t.top).map(x => x.textContent.trim());
    return { h: Math.round(t.height), under };
  });
  check("D-7", "at 360 × 740 the notice is a third of the screen, over every footer link", cov.h > 200 && cov.under.length >= 3, JSON.stringify(cov));

  console.log("\nD-8  Focus lands on controls that then disappear or turn off (image dialogs)");
  p = await sample();
  await p.click("#wrap-open");
  await p.waitForTimeout(1500);
  await p.focus("#w-next");
  for (let i = 0; i < 12 && !(await p.evaluate(() => document.querySelector("#w-next").disabled)); i++) {
    await p.keyboard.press("Enter");
    await p.waitForTimeout(450);
  }
  check("D-8", "Next on the last image: focus goes to the body", (await focusName(p)) === "BODY", await focusName(p));
  await p.keyboard.press("Tab");
  check("D-8", "  and the next Tab goes to Close, at the top", /^Close/.test(await focusName(p)), await focusName(p));
  await p.focus("#share-zip");
  const zip = p.waitForEvent("download", { timeout: 60000 });
  await p.keyboard.press("Enter");
  await zip;
  await p.waitForTimeout(400);
  check("D-8", "Download all (ZIP): focus is gone when it finishes", (await focusName(p)) === "BODY", await focusName(p));
  await p.evaluate(() => document.querySelector("#w-list input[type=checkbox]:checked").click());
  await p.waitForTimeout(600);
  await p.focus("#w-restore-b");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(600);
  check("D-8", "Restore the usual images and order: focus goes to the body", (await focusName(p)) === "BODY", await focusName(p));
  const LONG = Array.from({ length: 9 }, (_, i) => `Paragraph ${i + 1}. The river kept rising all spring, and the town learned again what it means to wait for water to fall. Every chapter sits with that waiting.`).join("\n\n");
  p = await open();
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(csv([["Title", "Author", "Status", "End date", "Rating", "Freeform thoughts"], ["The River Year", "Hale, Ann", "Finished", "2025-11-10", 4, LONG]])) });
  await p.waitForTimeout(600);
  await p.locator("#main button.book").first().click();
  await p.waitForTimeout(300);
  await p.click("#bookm-card");
  await p.waitForTimeout(1500);
  await p.focus("input[name=clayout][value=feature]");
  await p.keyboard.press("Space");
  await p.waitForTimeout(1200);
  await p.locator("#card-fix-btns button").first().focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(1500);
  check("D-8", "book card: a one-click fix in the can't-be-saved box drops focus", (await focusName(p)) === "BODY", await focusName(p));

  console.log("\nD-9  Status lines a screen reader isn't told about");
  check("D-9", "the share dialog's status line has no live region (the card dialog's has one)", await p.evaluate(() => !document.querySelector("#share-status").closest("[aria-live],[role=status]") && document.querySelector("#card-status").getAttribute("aria-live") === "polite"), "");
  p = await open();
  await p.setInputFiles("#file", { name: "x.csv", mimeType: "text/csv", buffer: Buffer.from("Nope,Nada\n1,2") });
  await p.waitForTimeout(500);
  check("D-9", "Couldn't read that file isn't a live region or alert", await p.evaluate(() => { const e = document.querySelector(".err"); return !!e && !e.closest("[aria-live],[role=alert],[role=status]"); }), "");

  console.log("\nD-10  Chart controls without names");
  p = await sample();
  const cdp = await p.context().newCDPSession(p);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const foc = nodes.filter(n => !n.ignored && (n.properties || []).some(x => x.name === "focusable" && x.value.value));
  const noName = foc.filter(n => !n.name?.value?.trim());
  check("D-10", "the year view (sample books) has 83 focusable controls with no name", noName.length === 83, noName.length);
  check("D-10", "  72 of them are matrix heatmap cells, buttons with no name", noName.filter(n => n.role?.value === "button").length === 72, noName.filter(n => n.role?.value === "button").length);
  const emptyImg = nodes.filter(n => !n.ignored && n.role?.value === "image" && !n.name?.value).length;
  check("D-10", "two charts are images with no name (Where your copies came from, How you found them)", emptyImg === 2, emptyImg);
  check("D-10", "tooltips aren't tied to their marks (no aria-describedby anywhere)", await p.evaluate(() => !document.querySelector("[aria-describedby]")), "");
  await p.evaluate(() => window.__wrapup.go(0));
  await p.waitForTimeout(500);
  check("D-10", "January's Gut vs. rubric rows open a book, but are buttons with no name", await p.evaluate(() => { const c = [...document.querySelectorAll(".card")].find(c => /Gut vs\. rubric/.test(c.querySelector("h3")?.textContent || "")); const h = c ? [...c.querySelectorAll("rect.hit[role=button]")] : []; return h.length > 0 && h.every(r => !r.getAttribute("aria-label")); }), "");

  console.log("\nD-11  The table sorts by mouse only");
  p = await sample();
  await p.click("summary:has-text('as a table')");
  await p.waitForTimeout(200);
  check("D-11", "column headers have no tabindex and no button", await p.evaluate(() => [...document.querySelectorAll(".tbl-wrap th")].every(th => th.tabIndex < 0 && !th.querySelector("button"))), "");

  console.log("\nD-12  Focus hidden under the top bar");
  for (const vp of [{ width: 1280, height: 900 }, { width: 360, height: 740 }]) {
    p = await sample({ viewport: vp });
    await p.focus("text=Guide and source");
    let hidden = 0;
    for (let i = 0; i < 240; i++) {
      await p.keyboard.press("Shift+Tab");
      hidden += await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body || a.closest("#bar")) return 0; return a.getBoundingClientRect().bottom <= document.querySelector("#bar").getBoundingClientRect().bottom + 1 ? 1 : 0; });
    }
    check("D-12", `${vp.width} px: moving back with Shift+Tab, some focused controls are entirely under the bar`, hidden >= 10, hidden);
  }

  console.log("\nD-13  Low: the tabs, IME typing, grouping and state");
  p = await sample();
  await p.locator("#tabs button", { hasText: "Jan" }).focus();
  await p.keyboard.press("ArrowRight");
  check("D-13", "ArrowRight on a month tab doesn't move to the next tab", /^Jan/.test(await focusName(p)), await focusName(p));
  check("D-13", "tabs have no tabpanel to point to", await p.evaluate(() => !document.querySelector("[role=tabpanel]") && ![...document.querySelectorAll("[role=tab]")].some(t => t.hasAttribute("aria-controls"))), "");
  await p.click("#wrap-open");
  await p.waitForTimeout(800);
  await p.focus("#s-handle");
  await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", isComposing: true, bubbles: true })));
  await p.waitForTimeout(200);
  check("D-14", "Escape while composing (IME) closes the dialog", await p.evaluate(() => document.querySelector("#share").hidden), "");
  await p.focus(".finder-in");
  await p.keyboard.type("an");
  await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true })));
  await p.waitForTimeout(300);
  check("D-14", "Enter while composing in Find a book opens a book", await p.evaluate(() => !document.querySelector("#bookm").hidden), "");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await p.locator(".topshelf button.book").first().click();
  await p.waitForTimeout(300);
  await p.click("#bookm-card");
  await p.waitForTimeout(1200);
  check("D-15", "book card: the Layout radios have no group name", await p.evaluate(() => !document.querySelector("#c-layout").closest("fieldset") && !document.querySelector("#c-layout").getAttribute("aria-label") && !document.querySelector("#c-layout").getAttribute("role")), "");

  console.log("\nD-16  Possible: the page behind a dialog stays in the accessibility tree");
  const cdp2 = await p.context().newCDPSession(p);
  const t2 = (await cdp2.send("Accessibility.getFullAXTree")).nodes;
  check("D-16", "with the card dialog open, the page's own tab buttons aren't ignored", t2.some(n => !n.ignored && n.role?.value === "tab"), "");

  console.log("\nD-17  Low: the image's position is clipped at 360 px");
  p = await sample({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await p.evaluate(() => window.__wrapup.go(0));
  await p.waitForTimeout(400);
  await p.tap("#share-open");
  await p.waitForTimeout(1200);
  check("D-17", "\"Image 1 of 2: The shelf\" is shown cut off", await p.evaluate(() => { const e = document.querySelector("#w-pos"); return e.scrollWidth > e.clientWidth; }), "");

  console.log("\nWhat works");
  p = await sample();
  const trap = async (openIt, id) => {
    await openIt();
    await p.waitForTimeout(800);
    let out = 0;
    for (let i = 0; i < 120; i++) {
      await p.keyboard.press(i < 90 ? "Tab" : "Shift+Tab");
      if (!(await inside(p, id))) out++;
    }
    await p.keyboard.press("Escape");
    await p.waitForTimeout(250);
    return out;
  };
  const cover = p.locator(".topshelf button.book").first();
  check("works", "Tab and Shift+Tab stay inside the book details window", (await trap(async () => { await cover.focus(); await p.keyboard.press("Enter"); }, "bookm")) === 0, "");
  check("works", "  and inside the book card dialog", (await trap(async () => { await cover.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(300); await p.click("#bookm-card"); }, "cardm")) === 0, "");
  check("works", "  and inside My Year in Books", (await trap(async () => { await p.click("#wrap-open"); }, "share")) === 0, "");
  await cover.focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("works", "a dialog opens with focus on Close", /^Close \(in #bookm\)/.test(await focusName(p)), await focusName(p));
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(200);
  const moved = await p.textContent("#bookm-h");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  check("works", "arrow to the next book, Escape: focus returns to that book's cover", (await focusName(p)).startsWith(moved), `${moved} / ${await focusName(p)}`);
  await p.click('[aria-label="Filter: London"]');
  await p.waitForTimeout(300);
  await back(p);
  check("works", "a filter on its own: Back undoes it", !(await filterOn(p)) && /shelfprint/.test(p.url()), p.url());
  await p.locator(".topshelf button.book").first().click();
  await p.waitForTimeout(300);
  await back(p);
  check("works", "Back closes the book details window", await p.evaluate(() => document.querySelector("#bookm").hidden) && /shelfprint/.test(p.url()), p.url());
  await p.locator(".topshelf button.book").first().click();
  await p.waitForTimeout(300);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await back(p);
  check("works", "close with Escape, then Back: leaves the page (no dead step)", /before\.html/.test(p.url()), p.url());
  p = await sample();
  const focusable = await p.evaluate(() => [...document.querySelectorAll("#main button, #main a[href], #main input, #main select, #main summary, #main [tabindex='0']")].length);
  check("works", "every cover is a button with a name that includes title and author", await p.evaluate(() => [...document.querySelectorAll("#main button.book")].every(b => / by .+Open details$/.test(b.getAttribute("aria-label")))), focusable);
  for (const w of [360, 320]) {
    p = await sample({ viewport: { width: w, height: 740 }, isMobile: true, hasTouch: true });
    const sw = [await p.evaluate(() => document.documentElement.scrollWidth)];
    await p.evaluate(() => window.__wrapup.go(0));
    await p.waitForTimeout(400);
    sw.push(await p.evaluate(() => document.documentElement.scrollWidth));
    await p.locator("#main button.book").first().tap();
    await p.waitForTimeout(400);
    sw.push(await p.evaluate(() => document.documentElement.scrollWidth));
    await p.tap("#bookm-card");
    await p.waitForTimeout(1200);
    sw.push(await p.evaluate(() => document.documentElement.scrollWidth));
    check("works", `${w} px: the year, a month, the book window, and the card dialog don't scroll sideways`, sw.every(x => x <= w), sw.join(", "));
  }
  p = await sample({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const bar = p.locator('[aria-label="Filter: London"]');
  await bar.scrollIntoViewIfNeeded();
  const bb = await bar.boundingBox();
  await p.touchscreen.tap(bb.x + 40, bb.y + bb.height / 2);
  await p.waitForTimeout(250);
  const tip = await p.evaluate(() => document.querySelector("#tip").style.opacity === "1"), first = await filterOn(p);
  await p.touchscreen.tap(bb.x + 40, bb.y + bb.height / 2);
  await p.waitForTimeout(300);
  check("works", "touch: the first tap on a bar shows its details, the second filters", tip && !first && (await filterOn(p)), `${tip} ${first}`);

  fs.rmSync(BEFORE, { force: true });
};
