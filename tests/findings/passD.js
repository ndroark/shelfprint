// Pass D (page interface and accessibility) of the stage 4 review: a check for each finding, labeled with its ID,
// that reports whether the problem it describes is there, and "works" checks of what already works. Run by
// ../findings.js, not on its own. Uses Chromium's accessibility tree (D-10, D-16), so it runs in Chromium only. The books are invented or the page's own sample books. Outside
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
const filterOn = p => p.evaluate(() => /Showing only books/.test(document.querySelector("#main")?.textContent || ""));
const back = async p => {
  await p.goBack({ waitUntil: "commit" }).catch(() => {});
  await p.waitForTimeout(400);
};

const SAMPLE_YEAR = String(new Date().getFullYear() - 1); // the sample books are always last year's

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

  console.log("\nD-1  Focus after a filter, a tab, or a link that redraws the page");
  let p = await sample();
  await p.focus('[aria-label="Filter: London"]');
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  const onBar = () => p.evaluate(() => { const a = document.activeElement; return !!a && a.matches(".filterbar") && /Showing only books/.test(a.textContent); });
  check("D-1", "Enter on a chart bar filters, but focus doesn't go to the \"Showing only books…\" line", !((await filterOn(p)) && (await onBar())), await focusName(p));
  check("D-1", "the \"Showing only books…\" line isn't a live region", await p.evaluate(() => [...document.querySelectorAll(".filterbar")].filter(f => /Showing only/.test(f.textContent)).some(f => !f.closest("[aria-live],[role=status],[role=alert]"))), "");
  await p.keyboard.press("Tab");
  check("D-1", "  and the next Tab starts again at the top of the page", /Create My Year in Books/.test(await focusName(p)), await focusName(p));
  await p.locator("text=Clear filter").focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on Clear filter: focus isn't on the view's heading", !(await p.evaluate(() => document.activeElement?.matches("#main h1"))), await focusName(p));
  await p.locator("#tabs button", { hasText: "Feb" }).focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on a month tab: focus doesn't stay on that tab", !/^Feb/.test(await focusName(p)) || !/^February/.test(await p.textContent("#main h1")), `${await focusName(p)}, ${await p.textContent("#main h1")}`);
  await p.locator("[data-go=year]").focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  check("D-1", "Enter on ← All of 2025: focus goes to the body", (await focusName(p)) === "BODY", await focusName(p));

  console.log("\nD-2  The year picker, from the keyboard");
  const YEARS3 = ["Title,Author,Status,End date,Rating", "A,X,Finished,2025-03-01,4", "B,X,Finished,2024-05-01,3", "C,X,Finished,2023-07-01,5"].join("\n");
  p = await open();
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(YEARS3) });
  await p.waitForTimeout(600);
  await p.focus(".yearsel");
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(300);
  const y1 = await p.textContent("#main h1");
  await p.keyboard.press("ArrowDown");
  await p.waitForTimeout(300);
  const y2 = await p.textContent("#main h1"), f2 = await p.evaluate(() => document.activeElement?.matches(".yearsel"));
  check("D-2", "two ArrowDowns on the year picker don't reach 2023, or focus leaves the picker", !(y1 === "2024" && y2 === "2023" && f2), `${y1}, ${y2}, ${f2}`);

  console.log("\nD-3  Back undoes steps in the order they were taken");
  const showing = p => p.evaluate(() => (document.querySelector("#main .filterbar.filter")?.textContent || "").replace(/\s+/g, " "));
  const view = p => p.evaluate(() => document.querySelector("#main h1")?.textContent || "");
  p = await sample();
  await p.click('[aria-label="Filter: London"]');
  await p.waitForTimeout(300);
  await p.locator("#tabs button", { hasText: "Jan" }).click();
  await p.waitForTimeout(300);
  await back(p);
  const a1 = [await filterOn(p), await view(p)];
  await back(p);
  const a2 = [await filterOn(p), await view(p), !/before\.html/.test(p.url())];
  await back(p);
  const a3 = /before\.html/.test(p.url());
  check("D-3", "filter, then a month tab: Back, Back, Back doesn't go month → filtered year → year → away", !(a1[0] && a1[1] === SAMPLE_YEAR && !a2[0] && a2[2] && a3), JSON.stringify([a1, a2, a3]));
  p = await sample();
  await p.locator("#tabs button", { hasText: "Jan" }).click();
  await p.waitForTimeout(300);
  await p.locator("#main button.book").first().click();
  await p.waitForTimeout(300);
  await p.locator("#bookm .chip").first().click();
  await p.waitForTimeout(300);
  await p.locator(`text=Show all of ${SAMPLE_YEAR}`).click();
  await p.waitForTimeout(300);
  await back(p);
  const b1 = [await filterOn(p), await view(p)];
  await back(p);
  const b2 = [await filterOn(p), await view(p)];
  check("D-3", "a filter in January, then Show all of the year: Back doesn't return to January filtered, then January", !(b1[0] && /^January/.test(b1[1]) && !b2[0] && /^January/.test(b2[1])), JSON.stringify([b1, b2]));
  const LOG = ["Title,Author,Status,End date,Rating,Tags", "A,X,Finished,2025-03-01,4,sea", "B,X,Finished,2025-05-01,3,sea", "C,Y,Finished,2025-07-01,5,land"].join("\n");
  p = await open();
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(LOG) });
  await p.waitForTimeout(600);
  await p.evaluate(() => window.__wrapup.setFilter("tag", "sea"));
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(LOG) });
  await p.waitForTimeout(600);
  await back(p);
  const c1 = await filterOn(p);
  await p.evaluate(() => window.__wrapup.setFilter("tag", "land"));
  await p.waitForTimeout(200);
  await back(p);
  check("D-3", "filter, load a new export, Back: the old file's filter comes back, or the next filter's Back leaves Shelfprint", c1 || (await filterOn(p)) || /before\.html/.test(p.url()), `${c1}, ${p.url()}`);
  p = await sample();
  await p.click('[aria-label="Filter: London"]');
  await p.waitForTimeout(300);
  await p.locator("#main button.book").first().click();
  await p.waitForTimeout(300);
  const tag2 = (await p.locator("#bookm .chip").nth(1).textContent()).trim();
  await p.locator("#bookm .chip").nth(1).click();
  await p.waitForTimeout(300);
  const d0 = await showing(p);
  await back(p);
  const d1 = await showing(p);
  await back(p);
  const d2 = [await filterOn(p), !/before\.html/.test(p.url())];
  check("D-3", "filter, open a book, pick another tag: Back doesn't return to the first filter, then to none", !(d0.includes(tag2) && /London/.test(d1) && !d2[0] && d2[1]), JSON.stringify([d0, d1, d2]));

  console.log("\nD-4  The Settings dialog's Tab loop");
  p = await sample();
  await p.click("#set-open");
  await p.waitForTimeout(400);
  await p.keyboard.press("Shift+Tab");
  check("D-4", "Shift+Tab from Close stays on Close", /^Close \(in #setm\)/.test(await focusName(p)), await focusName(p));
  await p.locator("#setm summary", { hasText: "Advanced" }).focus();
  await p.keyboard.press("Tab");
  check("D-4", "Tab from Advanced (the last control showing) doesn't go back to Close", !/^Close \(in #setm\)/.test(await focusName(p)), await focusName(p));

  console.log("\nD-5  Parts that redraw on a timer");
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
  check("D-5", "Settings: focus on Cover lookup status → Details doesn't stay there", !(/^Details/.test(s0) && /^Details/.test(await focusName(p))), `${s0} → ${await focusName(p)}`);
  await p.locator("#look-retry").focus();
  await p.waitForTimeout(1100);
  check("D-5", "Settings: the same for Try again now", !/^Try .*again now/.test(await focusName(p)), await focusName(p));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(900);
  await p.locator('#looktoast [data-t="off"]').focus();
  const t0 = await focusName(p);
  await p.waitForTimeout(800);
  check("D-5", "cover notice: focus on Got it, don't show this again doesn't stay there", !(/Got it/.test(t0) && /Got it/.test(await focusName(p))), `${t0} → ${await focusName(p)}`);
  const muts = await p.evaluate(() => new Promise(res => { let n = 0; const mo = new MutationObserver(m => (n += m.length)); mo.observe(document.querySelector("#looktoast"), { childList: true, subtree: true }); setTimeout(() => res(n), 3500); }));
  check("D-5", "cover notice: its live region is rewritten when nothing in it changed", muts >= 4, muts);

  console.log("\nD-6  Lookup status lines");
  check("D-6", "every request failed, yet the notice says services \"asked the page to pause\"", /asked the page to pause/.test(await p.textContent("#looktoast")), await p.textContent("#looktoast"));
  await p.click("#set-open");
  await p.waitForTimeout(400);
  const stTxt = await p.textContent("#setm-body .setsec");
  const gb = await p.locator("#setm-body label.tog", { hasText: "Google Books" }).locator("input").isChecked();
  check("D-6", "with Google Books off, Settings says the page \"uses the other service meanwhile\"", !gb && /uses the other service meanwhile/.test(stTxt), `${gb} ${stTxt.slice(0, 200)}`);

  console.log("\nD-7  The cover notice on a phone");
  p = await sample({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await p.tap("text=Turn on cover lookup to see covers");
  await p.waitForTimeout(2500);
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(300);
  const cov = await p.evaluate(() => {
    const t = document.querySelector("#looktoast").getBoundingClientRect();
    const under = [...document.querySelectorAll("#foot a, #foot button")].filter(x => x.getBoundingClientRect().bottom > t.top).map(x => x.textContent.trim());
    const help = document.querySelector("#looktoast .thelp");
    return { shown: !document.querySelector("#looktoast").hidden, h: Math.round(t.height), help: !!help && help.getClientRects().length > 0, under };
  });
  check("D-7", "at 360 × 740, scrolled to the end, the notice is over a footer link, or shows its help paragraph", cov.shown && (cov.help || cov.under.length > 0), JSON.stringify(cov));

  console.log("\nD-8  Focus after controls that turn off or go away (image dialogs)");
  p = await sample();
  await p.click("#wrap-open");
  await p.waitForTimeout(1500);
  await p.focus("#w-next");
  for (let i = 0; i < 12 && !(await p.evaluate(() => document.querySelector("#w-next").disabled)); i++) {
    await p.keyboard.press("Enter");
    await p.waitForTimeout(450);
  }
  check("D-8", "Next on the last image: focus doesn't move to Previous", !(await p.evaluate(() => document.activeElement?.id === "w-prev")), await focusName(p));
  await p.focus("#share-zip");
  const zip = p.waitForEvent("download", { timeout: 60000 });
  await p.keyboard.press("Enter");
  await zip;
  await p.waitForTimeout(400);
  check("D-8", "Download all (ZIP): focus isn't back on the button when it finishes", !(await p.evaluate(() => document.activeElement?.id === "share-zip")), await focusName(p));
  await p.evaluate(() => document.querySelector("#w-list input[type=checkbox]:checked").click());
  await p.waitForTimeout(600);
  await p.focus("#w-restore-b");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(600);
  check("D-8", "Restore the usual images and order: focus isn't on the list it restored", !(await p.evaluate(() => !!document.activeElement?.closest("#w-list"))), await focusName(p));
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
  check("D-8", "book card: a one-click fix in the can't-be-saved box drops focus", !(await p.evaluate(() => !!document.activeElement?.closest("#cardm"))), await focusName(p));

  console.log("\nD-9  Status lines a screen reader is told about");
  check("D-9", "the share dialog's status line has no live region", await p.evaluate(() => !document.querySelector("#share-status").closest("[aria-live],[role=status]")), "");
  p = await sample();
  await p.locator(".topshelf button.book").first().click();
  await p.waitForTimeout(300);
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(400);
  const said = [await p.textContent("#bookm-h"), await p.textContent("#sr-live").catch(() => "")];
  check("D-9", "the arrow keys open the next book without saying which", !said[1] || !said[1].includes(said[0].trim()), JSON.stringify(said));
  p = await open();
  await p.setInputFiles("#file", { name: "x.csv", mimeType: "text/csv", buffer: Buffer.from("Nope,Nada\n1,2") });
  await p.waitForTimeout(500);
  check("D-9", "Couldn't read that file isn't a live region or alert", await p.evaluate(() => { const e = document.querySelector(".err"); return !!e && !e.closest("[aria-live],[role=alert],[role=status]"); }), "");

  console.log("\nD-10  Chart controls and marks have names");
  p = await sample();
  const cdp = await p.context().newCDPSession(p);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const foc = nodes.filter(n => !n.ignored && (n.properties || []).some(x => x.name === "focusable" && x.value.value));
  const noName = foc.filter(n => !n.name?.value?.trim());
  check("D-10", "the year view (sample books) has focusable controls with no name", noName.length > 0, noName.map(n => n.role?.value).join(", "));
  const emptyImg = nodes.filter(n => !n.ignored && n.role?.value === "image" && !n.name?.value).length;
  check("D-10", "charts or marks are images with no name", emptyImg > 0, emptyImg);
  const heat = await p.evaluate(() => { const c = [...document.querySelectorAll(".card")].find(c => /heatmap|by dimension/i.test(c.querySelector("h3")?.textContent || "")) || document; const svg = [...c.querySelectorAll("svg")].find(s => s.querySelectorAll("rect").length > 60); return svg ? { stops: svg.querySelectorAll('[tabindex="0"]').length, label: svg.querySelector('[tabindex="0"]')?.getAttribute("aria-label") || "" } : null; });
  check("D-10", "the matrix heatmap isn't one keyboard stop per month, named with its scores", !heat || heat.stops !== 12 || !/^January: .*\d\.\d.*Open January$/.test(heat.label), JSON.stringify(heat));
  await p.focus('[aria-label="Filter: London"]');
  await p.waitForTimeout(200);
  check("D-10", "a focused chart bar's tooltip isn't tied to it (aria-describedby)", await p.evaluate(() => document.activeElement.getAttribute("aria-describedby") !== "tip"), "");
  await p.evaluate(() => window.__wrapup.go(0));
  await p.waitForTimeout(500);
  check("D-10", "January's Gut vs. rubric rows open a book, but are buttons with no name", await p.evaluate(() => { const c = [...document.querySelectorAll(".card")].find(c => /Gut vs\. rubric/.test(c.querySelector("h3")?.textContent || "")); const h = c ? [...c.querySelectorAll("rect.hit[role=button]")] : []; return h.length === 0 || h.some(r => !r.getAttribute("aria-label")); }), "");

  console.log("\nD-11  The table sorts from the keyboard");
  p = await sample();
  await p.click("summary:has-text('as a table')");
  await p.waitForTimeout(200);
  check("D-11", "column headers have no button", await p.evaluate(() => [...document.querySelectorAll(".tbl-wrap th")].some(th => !th.querySelector("button"))), "");
  if (await p.locator(".tbl-wrap th[data-k] button").count()) {
  await p.locator(".tbl-wrap th[data-k] button").nth(1).focus();
  const k1 = await p.evaluate(() => document.activeElement.closest("th").dataset.k);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(200);
  const sorted = await p.evaluate(k => ({ sort: document.querySelector(`.tbl-wrap th[data-k="${k}"]`).getAttribute("aria-sort"), focus: document.activeElement.closest?.("th")?.dataset.k }), k1);
  check("D-11", "  Enter on a column's button doesn't sort by it, or focus leaves it", sorted.sort === "none" || sorted.focus !== k1, JSON.stringify(sorted));
  }

  console.log("\nD-12  Focus hidden under the top bar");
  for (const vp of [{ width: 1280, height: 900 }, { width: 360, height: 740 }]) {
    p = await sample({ viewport: vp });
    await p.focus("text=Guide and source");
    let hidden = 0;
    for (let i = 0; i < 240; i++) {
      await p.keyboard.press("Shift+Tab");
      hidden += await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body || a.closest("#bar")) return 0; return a.getBoundingClientRect().bottom <= document.querySelector("#bar").getBoundingClientRect().bottom + 1 ? 1 : 0; });
    }
    check("D-12", `${vp.width} px: moving back with Shift+Tab, some focused controls are entirely under the bar`, hidden > 0, hidden);
  }

  console.log("\nD-13 to D-15  The view buttons, IME typing, grouping and state");
  p = await sample();
  check("D-13", "the view buttons claim to be tabs (role tab), or the current one isn't marked aria-current", await p.evaluate(y => !!document.querySelector("[role=tab],[role=tablist]") || !(document.querySelector("#tabs [aria-current]")?.textContent.trim() || "").startsWith(y), SAMPLE_YEAR), await p.evaluate(() => document.querySelector("#tabs [aria-current]")?.textContent.trim()));
  await p.click("#wrap-open");
  await p.waitForTimeout(800);
  await p.focus("#s-handle");
  await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", isComposing: true, bubbles: true })));
  await p.waitForTimeout(200);
  check("D-14", "Escape while composing (IME) closes the dialog", await p.evaluate(() => document.querySelector("#share").hidden), "");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await p.focus(".finder-in");
  await p.keyboard.type("an");
  await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true })));
  await p.waitForTimeout(300);
  check("D-14", "Enter while composing in Find a book opens a book", await p.evaluate(() => !document.querySelector("#bookm").hidden), "");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  await p.click('[aria-label="Filter: London"]');
  await p.waitForTimeout(300);
  check("D-15", "the active filter's bar isn't marked aria-pressed", await p.evaluate(() => document.querySelector('[aria-label="Filter: London"]').getAttribute("aria-pressed") !== "true" || [...document.querySelectorAll('[aria-label^="Filter: "]:not([aria-label="Filter: London"]), #main .chip')].some(x => x.getAttribute("aria-pressed") !== (/^London\d/.test(x.textContent) ? "true" : "false"))), "");
  await p.locator(".topshelf button.book, #main button.book").first().click();
  await p.waitForTimeout(300);
  await p.click("#bookm-card");
  await p.waitForTimeout(1200);
  check("D-15", "book card: the Layout radios have no group name", await p.evaluate(() => !document.querySelector("#c-layout").closest("fieldset") && !document.querySelector("#c-layout").getAttribute("aria-label")), "");

  console.log("\nD-16  The page behind a dialog is left out");
  const cdp2 = await p.context().newCDPSession(p);
  const t2 = (await cdp2.send("Accessibility.getFullAXTree")).nodes;
  check("D-16", "with the card dialog open, the page's view buttons aren't ignored", t2.some(n => !n.ignored && (n.role?.value === "tab" || (n.role?.value === "navigation" && n.name?.value === "Views"))), "");
  for (let i = 0; i < 3 && (await p.locator(".modal:not([hidden])").count()); i++) {
    await p.keyboard.press("Escape");
    await p.waitForTimeout(300);
  }
  check("D-16", "  and after it closes, the page stays inert", await p.evaluate(() => document.querySelector("#root").inert), "");

  console.log("\nD-17  The image's position at 360 px");
  p = await sample({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await p.evaluate(() => window.__wrapup.go(0));
  await p.waitForTimeout(400);
  await p.tap("#share-open");
  await p.waitForTimeout(1200);
  check("D-17", "\"Image 1 of 2: The shelf\" is shown cut off", await p.evaluate(() => { const e = document.querySelector("#w-pos"); return e.scrollWidth > e.clientWidth; }), "");

  console.log("\nForget the saved data");
  p = await open();
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(LOG) });
  await p.waitForTimeout(600);
  await p.click("#forget");
  await p.waitForTimeout(400);
  const asked = await p.evaluate(() => /Forget the saved data\?/.test(document.querySelector("#foot")?.textContent || "") && document.activeElement?.dataset.f === "no");
  if (asked) {
    await p.keyboard.press("Enter");
    await p.waitForTimeout(300);
  }
  check("works", "Forget the saved data asks first; Keep it keeps the log and puts focus back on the link", asked && (await p.evaluate(() => document.activeElement?.id === "forget" && !!document.querySelector("#main h1"))), `${asked}, ${await focusName(p)}`);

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
  check("works", "a filter on its own: Back undoes it", !(await filterOn(p)) && !/before\.html/.test(p.url()), p.url());
  await p.locator(".topshelf button.book").first().click();
  await p.waitForTimeout(300);
  await back(p);
  check("works", "Back closes the book details window", await p.evaluate(() => document.querySelector("#bookm").hidden) && !/before\.html/.test(p.url()), p.url());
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
