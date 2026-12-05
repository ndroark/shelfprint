// Pass C (layout and drawing) of the stage 4 review. Run by ../findings.js, not on its own. Unlike Passes A, B, and D,
// each check here says what should happen; a check labeled with a finding (C-1 …) that doesn't hold is that finding
// showing. Checks labeled "baseline" are things that work and should keep working. The books are invented. Outside
// requests are blocked.

const csv = rows => rows.map(r => r.map(v => (/[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : v ?? "")).join(",")).join("\n");

/* Records, per 2D context, every fillText with its measured box, every clipped path's box (covers), fills and
   rectangles. sizeCanvas calls setTransform after sizing, which starts a fresh log. */
function instrument() {
  const P = CanvasRenderingContext2D.prototype;
  window.__ctxs = [];
  const L = c => c.__log || ((c.__log = { ops: [], path: null, depth: 0, clips: [] }), window.__ctxs.push(c), c.__log);
  const hook = (n, f) => { const o = P[n]; P[n] = function (...a) { f.call(this, L(this), a); return o.apply(this, a); }; };
  const add = (lg, x, y) => { const p = lg.path || (lg.path = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }); p.l = Math.min(p.l, x); p.r = Math.max(p.r, x); p.t = Math.min(p.t, y); p.b = Math.max(p.b, y); };
  hook("beginPath", lg => (lg.path = null));
  hook("moveTo", (lg, [x, y]) => add(lg, x, y));
  hook("lineTo", (lg, [x, y]) => add(lg, x, y));
  hook("quadraticCurveTo", (lg, [a, b, x, y]) => (add(lg, a, b), add(lg, x, y)));
  hook("roundRect", (lg, [x, y, w, h]) => (add(lg, x, y), add(lg, x + w, y + h)));
  hook("rect", (lg, [x, y, w, h]) => (add(lg, x, y), add(lg, x + w, y + h)));
  hook("arc", (lg, [x, y, r]) => (add(lg, x - r, y - r), add(lg, x + r, y + r)));
  hook("save", lg => lg.depth++);
  hook("restore", lg => { lg.depth--; while (lg.clips.length && lg.clips[lg.clips.length - 1] > lg.depth) lg.clips.pop(); });
  hook("clip", lg => lg.path && (lg.ops.push({ k: "clip", ...lg.path }), lg.clips.push(lg.depth)));
  hook("setTransform", function (lg, [a]) { Object.assign(lg, { ops: [], path: null, depth: 0, clips: [], scale: a, W: this.canvas.width / a, H: this.canvas.height / a }); });
  const oFT = P.fillText, oMT = P.measureText;
  P.fillText = function (t, x, y, ...r) {
    // a maxWidth argument draws the text narrower, so its box is at most that wide
    const lg = L(this), s = String(t), m = oMT.call(this, s), a = this.textAlign, mw = r[0] != null ? Math.min(m.width, r[0]) : m.width,
      l = a === "center" ? x - mw / 2 : a === "right" || a === "end" ? x - mw : x;
    lg.ops.push({ k: "text", t: s, x, y, l, r: l + mw, top: y - (m.actualBoundingBoxAscent || 0), b: y + (m.actualBoundingBoxDescent || 0), font: this.font, clip: lg.clips.length > 0, narrow: mw < m.width });
    return oFT.call(this, t, x, y, ...r);
  };
}
/* Shrinks the second PNG (Double) to the first's size and compares them pixel by pixel. Runs in the page. */
async function diffDown([u1, u2]) {
  const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const [a, b] = [await img(u1), await img(u2)];
  const c = document.createElement("canvas"); c.width = a.width; c.height = a.height;
  const x = c.getContext("2d");
  x.drawImage(a, 0, 0);
  const A = x.getImageData(0, 0, a.width, a.height).data;
  x.imageSmoothingQuality = "high"; x.clearRect(0, 0, a.width, a.height); x.drawImage(b, 0, 0, a.width, a.height);
  const B = x.getImageData(0, 0, a.width, a.height).data;
  let s = 0, big = 0;
  for (let i = 0; i < A.length; i += 4) { const d = (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2])) / 3; s += d; if (d > 64) big++; }
  return { mean: s / (A.length / 4), big: Math.round((big / (A.length / 4)) * 10000) / 100, size: [a.width, b.width] };
}
/* What's wrong with one drawn image: text or covers off the image, past the margins, into the footer, or over each
   other. kind: "set" (My Year or Month in Books), "single" (the month or year image), "card" (a book card). */
function problems({ W, H, ops }, kind, fmt) {
  let footTop, footBase, padX;
  if (kind === "set") [footTop, footBase, padX] = [H - 120, H - 72, 72];
  else if (kind === "single") { const pad = fmt === "story" ? 84 : 68, fy = H - pad - (fmt === "story" ? 60 : 0); [footTop, footBase, padX] = [fy - 54, fy, pad]; }
  else { const fy = H - 140 - (H === 1920 ? 150 : 0); [footTop, footBase, padX] = [fy, fy + 60, 80]; }
  const out = [], texts = ops.filter(o => o.k === "text" && !o.clip && o.t.trim() && o.t !== "“"),
    body = texts.filter(o => Math.abs(o.y - footBase) > 0.5),
    covers = ops.filter(o => o.k === "clip" && o.r - o.l >= 28 && o.b - o.t >= 40);
  const over = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.top ?? a.t, b.top ?? b.t) > 2;
  for (const o of texts) {
    if (o.l < -0.5 || o.r > W + 0.5 || o.top < -0.5 || o.b > H + 0.5) out.push(["text off the image", o]);
    else if (o.l < padX - 20 || o.r > W - padX + 20) out.push(["text past the margin", o]);
  }
  body.forEach(o => o.b > footTop + 1 && out.push(["text into the footer", o]));
  covers.forEach(c => c.b > H + 0.5 ? out.push(["cover off the image", c]) : c.b > footTop + 1 && out.push(["cover into the footer", c]));
  texts.forEach((a, i) => texts.slice(i + 1).forEach(b => over(a, b) && out.push(["text over text", a, b])));
  body.forEach(t => covers.forEach(c => !(/^\d{1,3}$/.test(t.t) && t.l >= c.l && t.r <= c.r) && over(t, { ...c, top: c.t }) && out.push(["text over a cover", t, c])));
  return out;
}
const kinds = pr => [...new Set(pr.map(p => p[0]))].join(", ") || "none";
const box = o => `${o.t && typeof o.t === "string" ? JSON.stringify(o.t.slice(0, 30)) + " " : ""}[${Math.round(o.l)}–${Math.round(o.r)} × ${Math.round(o.top ?? o.t)}–${Math.round(o.b)}]`;

module.exports = async ({ browser, HTML, bug, works }) => {
  const check = (id, what, ok, got) => (id === "baseline" ? works(what, ok, got) : bug(id, `should: ${what}`, !ok, got));
  const open = async (text, prefs) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(instrument);
    await ctx.addInitScript(p => Object.entries(p).forEach(([k, v]) => localStorage.setItem(k, v)), { "wrapup:settings-seen": "1", ...(prefs || {}) });
    const p = await ctx.newPage();
    p.on("pageerror", e => check("baseline", "no errors on the page", false, e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + HTML);
    await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
    await p.waitForTimeout(700);
    return p;
  };
  const ready = async p => { await p.waitForTimeout(150); await p.waitForFunction(() => !document.querySelector("#share-dl").disabled, null, { timeout: 20000 }); await p.waitForTimeout(100); };
  const cardReady = async p => { await p.waitForTimeout(300); await p.waitForFunction(() => document.querySelector("#card-status").textContent !== "Making the card…", null, { timeout: 30000 }); await p.waitForTimeout(150); };
  const month = async p => { await p.evaluate(() => (location.hash = "2025-nov")); await p.waitForTimeout(400); };
  const logOf = (p, sel) => p.evaluate(s => { const l = document.querySelector(s).getContext("2d").__log; return { W: l.W, H: l.H, ops: l.ops }; }, sel);
  const texts = async (p, sel) => (await logOf(p, sel)).ops.filter(o => o.k === "text").map(o => o.t);
  const click = (p, sel) => p.$eval(sel, i => i.click());
  const names = p => p.$$eval("#w-list li", ls => ls.map(l => l.querySelector(".nm").firstChild.textContent.trim()));
  const switchOn = (p, n) => p.$$eval("#w-list li", (ls, n) => { const i = [...ls].find(l => l.querySelector(".nm").firstChild.textContent.trim() === n)?.querySelector("input"); if (i && !i.checked) i.click(); }, n);
  const show = (p, n) => p.$$eval("#w-list li", (ls, n) => [...ls].find(l => l.querySelector(".nm").firstChild.textContent.trim().startsWith(n)).querySelector(".nm").click(), n);
  const openCard = async (p, title) => {
    await p.evaluate(() => document.querySelector("#cardm:not([hidden]) [data-close]")?.click());
    await p.evaluate(() => document.querySelector("#bookm:not([hidden]) [data-close]")?.click());
    await p.waitForTimeout(200);
    await p.click(".finder-in"); await p.fill(".finder-in", ""); await p.keyboard.type(title); await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
    await p.click("#bookm-card"); await cardReady(p);
  };
  const cardRadio = async (p, n, v) => { await p.$eval(`#cardm input[name=${n}][value="${v}"]`, i => i.click()); await cardReady(p); };

  const HEAD = ["Title", "Author", "Status", "Start date", "End date", "Genre", "Rating", "Tags", "Format", "Page count", "Publication year", "Original language", "Author gender", "Freeform thoughts"];
  const bk = (t, d, more = {}) => [t, more.author || "Hale, Ann", "Finished", d, d, more.genre || "Fiction", more.rating ?? 4, more.tags || "", "Print", more.pages || 250, more.pub || 2000, more.lang || "", more.gender || "", more.text || ""];
  const nov = i => `2025-11-${String(1 + (i % 28)).padStart(2, "0")}`;
  const yearDay = (i, n) => new Date(Date.UTC(2025, 0, 1 + Math.floor((i * 364) / n))).toISOString().slice(0, 10);

  /* ---------- C-1: the month or year image with many books ---------- */
  console.log("\nC-1  The month or year image, All, with a big year");
  // found by stepping five books at a time: Square first overflows at 115, Post 4:5 at 145, Story at 185
  for (const [n, fmts] of [[110, ["square"]], [115, ["square"]], [140, ["portrait"]], [145, ["portrait"]], [180, ["story"]], [185, ["story"]], [200, ["portrait", "square", "story"]]]) {
    const p = await open(csv([HEAD, ...Array.from({ length: n }, (_, i) => bk(`Book ${i + 1}`, yearDay(i, n), { tags: i % 3 ? "small towns" : "grief" }))]));
    await click(p, "#wrap-open"); await ready(p);
    await click(p, "input[name=smode][value=single]"); await ready(p);
    await click(p, "input[name=scount][value='0']"); await ready(p);
    await p.fill("#s-handle", "@maryreads"); await p.waitForTimeout(400); await ready(p);
    for (const fmt of fmts) {
      await click(p, `input[name=sfmt][value=${fmt}]`); await ready(p);
      const lg = await logOf(p, "#share-canvas"), pr = problems(lg, "single", fmt);
      const off = pr.filter(x => x[0] === "cover off the image").length;
      const id = (fmt === "square" && n < 115) || (fmt === "portrait" && n < 145) || (fmt === "story" && n < 185) ? "baseline" : "C-1";
      // past what fits, that size is turned off for All (or, when no size fits, the top 20 is shown), and the status says why
      const off2 = await p.$eval(`input[name=sfmt][value=${fmt}]`, i => i.disabled) || await p.$eval("input[name=scount][value='0']", i => i.disabled),
        st = await p.$eval("#share-status", e => e.textContent);
      check(id, `a year of ${n}, All, ${fmt}: every cover above the footer${id === "C-1" ? ", and All is off in this size, with the reason given" : ""}`, !pr.length && (id === "baseline" || (off2 && /don't fit on one image/.test(st))), `${kinds(pr)}${off ? `; ${off} covers past the bottom edge` : ""}; ${st.slice(0, 120)}`);
    }
    await p.context().close();
  }

  /* ---------- C-2: right-to-left words on a book card ---------- */
  console.log("\nC-2  Right-to-left text on a book card");
  {
    const R = [
      bk("Hebrew Review", "2025-11-03", { text: "זה ספר נפלא על משפחה ואובדן" }),
      bk("Arabic Review", "2025-11-04", { text: "رواية جميلة عن العائلة والفقد" }),
      bk("Mixed Review", "2025-11-05", { text: "The line שיר השירים אשר לשלמה stayed with me." })
    ];
    const p = await open(csv([HEAD, ...R]));
    // the browser's own order for a right-to-left run: the first word typed is drawn furthest right
    const browserFirstRight = await p.evaluate(() => {
      const d = document.createElement("div");
      d.style.cssText = "font:40px serif;white-space:nowrap;display:inline-block;position:absolute";
      d.innerHTML = '<span id="f1">זה</span> ספר נפלא';
      document.body.appendChild(d);
      const f = d.querySelector("#f1").getBoundingClientRect(), all = d.getBoundingClientRect();
      d.remove();
      return all.right - f.right < 4;
    });
    check("baseline", "in the browser's own layout, the first Hebrew word is at the right end of its line", browserFirstRight, "it isn't");
    for (const [t, first, last] of [["Hebrew Review", "זה", "ואובדן"], ["Arabic Review", "رواية", "والفقد"], ["Mixed Review", "שיר", "לשלמה"]]) {
      await openCard(p, t);
      const ops = (await logOf(p, "#card-canvas")).ops.filter(o => o.k === "text"), a = ops.find(o => o.t === first), b = ops.find(o => o.t.replace(/[.,]/g, "") === last);
      const sameLine = a && b && Math.abs(a.y - b.y) < 1;
      check("C-2", `${t}: the first word, “${first}”, is right of “${last}”, as the reader reads it`, !(a && b) || !sameLine || a.l > b.l, `“${first}” at x ${Math.round(a?.l)}, “${last}” at x ${Math.round(b?.l)}: the words are in typed order from left to right`);
    }
    await p.context().close();
  }

  /* ---------- C-3: titles written without spaces ---------- */
  console.log("\nC-3  Titles with no spaces to break at (Japanese, Chinese, a long compound)");
  {
    const T = ["世界の終りとハードボイルド・ワンダーランド", "色彩を持たない多崎つくると彼の巡礼の年", "海辺のカフカ", "ノルウェイの森", "1Q84 BOOK1〈4月‐6月〉前編", "騎士団長殺し 第1部 顕れるイデア編", "三体黑暗森林", "Donaudampfschifffahrtsgesellschaftskapitän"];
    const p = await open(csv([HEAD, ...T.map((t, i) => bk(t, nov(i), { author: "村上 春樹" }))]));
    await month(p);
    await click(p, "#share-open"); await ready(p);
    let pr = problems(await logOf(p, "#share-canvas"), "set");
    check("C-3", "My Month in Books, The shelf: every title stays in its column, on the image", !pr.length, pr.slice(0, 2).map(x => `${x[0]}: ${box(x[1])}`).join("; "));
    await click(p, "input[name=smode][value=single]"); await ready(p);
    for (const fmt of ["portrait", "square"]) {
      await click(p, `input[name=sfmt][value=${fmt}]`); await ready(p);
      pr = problems(await logOf(p, "#share-canvas"), "single", fmt);
      check(fmt === "portrait" ? "baseline" : "C-3", `the month image, ${fmt}: titles don't run into each other`, !pr.length, pr.slice(0, 2).map(x => `${x[0]}: ${box(x[1])}${x[2] ? " / " + box(x[2]) : ""}`).join("; "));
    }
    await p.context().close();
  }

  /* ---------- C-4: a heading the reader typed ---------- */
  console.log("\nC-4  Headings typed for My Month in Books and My Year in Books");
  {
    const p = await open(csv([HEAD, ...Array.from({ length: 6 }, (_, i) => bk(`Book ${i + 1}`, nov(i)))]));
    await month(p);
    await click(p, "#share-open"); await ready(p);
    for (const h of ["Books that kept me company through a long, rainy November", "📚".repeat(30)]) {
      await p.fill("#w-head-in", h); await p.$eval("#w-head-in", e => e.blur()); await p.waitForTimeout(600); await ready(p);
      const drawn = (await texts(p, "#share-canvas"))[1], said = await p.$eval("#share-panel, #w-head", e => e.innerText).catch(() => "");
      check("C-4", `the heading (${[...h].length} characters, inside the box's 60) is drawn whole, or the dialog says it doesn't fit`, drawn === h || /fit/i.test(said), `${JSON.stringify(drawn)}; the dialog says nothing about it`);
      if (/📚/.test(h)) check("baseline", "a heading shortened at an emoji isn't left with half of one", !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(drawn), JSON.stringify(drawn));
    }
    await p.context().close();
  }
  {
    // a genre shelf named with the box's 48 characters, with more books than fit on one image
    const name = "Fantasy and science fiction I couldn't put down"; // 47 characters
    const p = await open(csv([HEAD, ...Array.from({ length: 34 }, (_, i) => bk(`Book ${i + 1}`, yearDay(i, 34), { genre: "Fantasy", rating: 5 }))]),
      { "wrapup:shelves:2025": JSON.stringify([{ id: "s1", values: [{ f: "genre", v: "Fantasy" }], name: name }]) });
    await click(p, "#wrap-open"); await ready(p);
    await show(p, "Fantasy and science"); await ready(p);
    const one = (await texts(p, "#share-canvas"))[1];
    check("baseline", `a ${name.length}-character shelf name fits on its first image`, one === name, JSON.stringify(one));
    await click(p, "#w-next"); await ready(p);
    const two = (await texts(p, "#share-canvas"))[1];
    check("C-4", `on its second image, “${name}, continued” is drawn whole`, two === `${name}, continued`, JSON.stringify(two));
    await p.context().close();
  }

  /* ---------- C-5: a Square card with the matrix and three rows of tags ---------- */
  console.log("\nC-5  A Square book card, Standard, with the matrix and three rows of tags");
  {
    const H5 = [...HEAD, "Character pressure", "Style & Voice", "Conceptual Charge", "Structure & Form", "Affective Afterlife", "Matrix Average"];
    const tags = "found family across generations, grief and its long aftermath, small coastal towns, rivers and floods, letters never sent, winter in the north";
    const p = await open(csv([H5, [...bk("Square Test", "2025-11-03", { tags }), 4, 4, 5, 3, 4, "4.00"]]), { "wrapup:card-prefs": JSON.stringify({ size: "square", inc: { rating: true, genre: true, date: true, matrix: true, tags: true } }) });
    await openCard(p, "Square Test");
    await cardRadio(p, "clayout", "standard");
    await p.evaluate(() => document.querySelectorAll("#c-tags input").forEach(i => !i.checked && i.click()));
    await cardReady(p);
    const pr = problems(await logOf(p, "#card-canvas"), "card"), on = !(await p.$eval("#card-dl", e => e.disabled));
    check("C-5", "nothing is drawn over the cover, or the card can't be saved and says why", !pr.length || !on, `${pr.map(x => `${x[0]}: ${box(x[1])}`).join("; ")}; the card can be saved`);
    await cardRadio(p, "cstyle", "headline");
    check("baseline", "with a Headline top line (a smaller cover), nothing overlaps", !problems(await logOf(p, "#card-canvas"), "card").length, kinds(problems(await logOf(p, "#card-canvas"), "card")));
    await p.context().close();
  }

  /* ---------- C-6: names from the sheet, shortened ---------- */
  console.log("\nC-6  Names from the sheet on images");
  {
    const DIMS = ["Characterization", "Prose and sentence craft", "Worldbuilding", "Pacing and plot", "Emotional impact", "Originality", "Themes", "Rereadability"];
    const H6 = [...HEAD, ...DIMS, "Matrix Average"];
    const r = (t, i, more) => [...bk(t, nov(i), more), ...DIMS.map((_, j) => 3 + ((i + j) % 3)), "4.00"];
    const rows = [
      r("One", 0, { gender: "Non-binary / genderqueer (two authors)", tags: "grief and the long aftermath of loss, rivers", pub: 1990 }),
      r("Two", 1, { gender: "Woman", tags: "grief and the long aftermath of loss, rivers", pub: 2001 }),
      r("Three", 2, { gender: "Man", tags: "rivers", pub: 2012 }),
      r("Four", 3, { gender: "Woman", tags: "", pub: 1955 }),
      r("Five", 4, { gender: "Woman", tags: "", pub: 2020 })
    ];
    const p = await open(csv([H6, ...rows]), { "wrapup:card-prefs": JSON.stringify({ inc: { matrix: true } }) });
    await openCard(p, "One");
    await cardRadio(p, "clayout", "standard");
    const cut = (await texts(p, "#card-canvas")).filter(t => /…$/.test(t));
    check("C-6", "a book card shows the eight matrix categories by name", !cut.length, cut.join(", "));
    await p.evaluate(() => document.querySelector("#cardm:not([hidden]) [data-close]")?.click());
    await p.evaluate(() => document.querySelector("#bookm:not([hidden]) [data-close]")?.click());
    await month(p);
    await click(p, "#share-open"); await ready(p);
    for (const n of await names(p)) await switchOn(p, n);
    await ready(p);
    await p.evaluate(() => document.querySelectorAll("#w-copts input[type=checkbox]").forEach(i => !i.checked && i.click()));
    await ready(p);
    for (const [img, want, id] of [["Gut vs. rubric", "Prose and sentence craft", "C-6"], ["My reading profile", "Non-binary / genderqueer (two authors)", "C-6"], ["Threads of the month", "grief and the long aftermath of loss", "baseline"]]) {
      await show(p, img); await ready(p);
      const t = await texts(p, "#share-canvas");
      check(id, `${img}: “${want}” is shown whole`, t.includes(want), t.filter(x => /…$/.test(x)).join(", ") || "not drawn");
    }
    await p.context().close();
  }

  {
    // a tag filter's name in the top line, once a renamed heading moves the month up there
    const tag = "speculative fiction in translation";
    const p = await open(csv([HEAD, ...Array.from({ length: 6 }, (_, i) => bk(`Book ${i + 1}`, nov(i), { tags: i < 4 ? tag : "other" }))]));
    await month(p);
    await p.evaluate(t => [...document.querySelectorAll("button.chip")].find(e => e.textContent.trim().startsWith(t)).click(), tag);
    await p.waitForTimeout(500);
    await click(p, "#share-open"); await ready(p);
    const before = (await texts(p, "#share-canvas"))[0];
    check("baseline", "the filter's name is whole in the usual top line", before.includes(`“${tag.toUpperCase()}”`), before);
    await p.fill("#w-head-in", "My November"); await p.$eval("#w-head-in", e => e.blur()); await p.waitForTimeout(600); await ready(p);
    const after = (await texts(p, "#share-canvas"))[0];
    check("C-6", "with a renamed heading, the month moves into the top line and the filter's name is still whole", after.includes(`“${tag.toUpperCase()}”`), after);
    await p.context().close();
  }

  /* ---------- C-7: a long name or handle in the footer ---------- */
  console.log("\nC-7  A long name or handle in the footer");
  {
    const p = await open(csv([HEAD, ...Array.from({ length: 6 }, (_, i) => bk(`Book ${i + 1}`, nov(i), { tags: i < 3 ? "grief" : "" }))]));
    await month(p);
    await click(p, "#share-open"); await ready(p);
    await click(p, "input[name=smode][value=single]"); await ready(p);
    for (const h of ["Mary Elizabeth Smithson · @maryreads", "@BOOKSANDCOFFEEWITHMARYELIZABETHSMITHSON"]) {
      await p.fill("#s-handle", h); await p.waitForTimeout(400); await ready(p);
      const ops = (await logOf(p, "#share-canvas")).ops.filter(o => o.k === "text" && Math.abs(o.y - 1282) < 1);
      const credit = ops.find(o => o.t === "Shelfprint"), thread = ops.find(o => /^Thread|…$/.test(o.t));
      check("C-7", `the month image with “${h}”: the credit stays inside the margin and the thread line isn't cut`, credit.l >= 68 && thread && !/…$/.test(thread.t), `credit at x ${Math.round(credit.l)}; thread line ${JSON.stringify(thread && thread.t)}`);
    }
    await click(p, "input[name=smode][value=wrapped]"); await ready(p);
    // Set footers don't fit the handle. Whether 40 capitals fit depends on the system's sans-serif font (they fit in
    // Inter, not in GitHub's Ubuntu fonts), so this uses 40 of the widest letter, which runs off in any font.
    await p.fill("#s-handle", "@" + "W".repeat(39)); await p.waitForTimeout(400); await ready(p);
    const ops = (await logOf(p, "#share-canvas")).ops.filter(o => o.k === "text" && Math.abs(o.y - 1278) < 1);
    const credit = ops.find(o => o.t === "Shelfprint");
    check("C-7", "My Month in Books with a 40-character handle: the credit and handle stay inside the margin", credit.l >= 72 && Math.min(...ops.map(o => o.l)) >= 72, `credit at x ${Math.round(credit.l)}, handle from x ${Math.round(Math.min(...ops.map(o => o.l)))}`);
    await p.context().close();
  }

  /* ---------- baseline: what works ---------- */
  console.log("\nBaseline");
  {
    // the reader's note is drawn whole, over as many images as it needs; Double is Standard, larger
    const note = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The river kept coming back this month, in three books at once; I didn't plan it. Extraordinarilylongwordwithoutanyspaces${i} too.`).join("\n\n").slice(0, 3000);
    const p = await open(csv([HEAD, ...Array.from({ length: 8 }, (_, i) => bk(`Book ${i + 1}`, nov(i), { tags: i < 4 ? "grief, rivers" : "rivers", pub: 1950 + i * 9, lang: ["English", "Japanese", "Spanish"][i % 3] }))]));
    await month(p);
    await click(p, "#share-open"); await ready(p);
    for (const n of await names(p)) await switchOn(p, n);
    await ready(p);
    await p.fill("#w-note-in", note); await p.$eval("#w-note-in", e => e.blur()); await p.waitForTimeout(600); await ready(p);
    await show(p, "Notes from my reading life"); await ready(p);
    const pages = +(await p.$eval("#w-pos", e => e.textContent.match(/\((\d+) of (\d+)\)/)?.[2] || 1));
    let words = [], bad = [];
    for (let k = 0; k < pages; k++) {
      const lg = await logOf(p, "#share-canvas");
      bad.push(...problems(lg, "set"));
      words.push(...lg.ops.filter(o => o.k === "text" && o.y > 240 && o.y < 1215).map(o => o.t));
      if (k < pages - 1) { await click(p, "#w-next"); await ready(p); }
    }
    const joined = words.join(" ").replace(/\s+/g, ""), want = note.replace(/\s+/g, "");
    check("baseline", `a ${note.length.toLocaleString()}-character note is drawn whole over ${pages} images, inside the margins`, joined === want && !bad.length, `${joined.length} of ${want.length} characters; ${kinds(bad)}`);
    // Double: the same text in the same places, for every image in the set
    await p.$$eval("#w-list li", ls => ls[0].querySelector(".nm").click()); await ready(p);
    const total = +(await p.$eval("#w-pos", e => e.textContent.match(/of (\d+)/)[1]));
    const run = async () => { const out = []; await p.$$eval("#w-list li", ls => ls[0].querySelector(".nm").click()); await ready(p); for (let k = 0; k < total; k++) { out.push((await logOf(p, "#share-canvas")).ops.filter(o => o.k === "text").map(o => [o.t, Math.round(o.x * 100), Math.round(o.y * 100)])); if (k < total - 1) { await click(p, "#w-next"); await ready(p); } } return JSON.stringify(out); };
    const std = await run();
    await click(p, "#share input[name=sres][value='2']"); await ready(p);
    const dbl = await run();
    await click(p, "#share input[name=sres][value='1']"); await ready(p);
    check("baseline", `at Double, all ${total} images in the set have the same text in the same places as at Standard`, std === dbl, "they differ");
    // and the same picture: The shelf at Double, shrunk to 1080 px, against Standard
    const shot = () => p.$eval("#share-canvas", c => c.toDataURL("image/png"));
    await p.$$eval("#w-list li", ls => ls[0].querySelector(".nm").click()); await ready(p);
    const a = await shot();
    await click(p, "#share input[name=sres][value='2']"); await ready(p);
    const b = await shot();
    await click(p, "#share input[name=sres][value='1']"); await ready(p);
    const d = await p.evaluate(diffDown, [a, b]);
    check("baseline", `The shelf at Double, shrunk to 1080 px, matches Standard (mean difference ${d.mean.toFixed(2)} of 255; ${d.big}% of pixels differ by more than 64)`, d.mean < 3 && d.big < 1, JSON.stringify(d));
    await p.context().close();
  }
  {
    // a Long-form review: every word drawn once, in order, across the cards; Double matches Standard
    const text = Array.from({ length: 9 }, (_, i) => `Paragraph ${i + 1} of a long review. The river in this book keeps coming back; it carries the family's grief and their letters. I kept thinking about the winter chapter long after I finished.`).join("\n\n");
    const p = await open(csv([HEAD, bk("Long Review", "2025-11-03", { text })]));
    await openCard(p, "Long Review");
    await cardRadio(p, "clayout", "long");
    const n = await p.$eval("#card-thumbs", e => e.querySelectorAll("button").length);
    const logs = () => p.evaluate(n => window.__ctxs.filter(c => !c.canvas.isConnected && c.__log.W === 1080 && c.__log.H === 1350 && c.canvas.width > 100).slice(-n).map(c => c.__log.ops), n);
    const std = await logs();
    const drawn = std.flatMap(ops => ops.filter(o => o.k === "text" && /Newsreader/.test(o.font)).map(o => o.t));
    let at = 0;
    const want = text.split(/\s+/), inOrder = want.every(w => (at = drawn.indexOf(w, at)) > -1 && ++at);
    const has = inOrder && drawn.filter(w => w === "Paragraph").length === 9;
    const over = std.flatMap(ops => problems({ W: 1080, H: 1350, ops }, "card"));
    check("baseline", `a long review is drawn whole across ${n} Long-form cards, with nothing over anything`, has && !over.length, has ? over.slice(0, 2).map(x => `${x[0]}: ${box(x[1])}${x[2] ? " / " + box(x[2]) : ""}`).join("; ") : "words missing, out of order, or repeated");
    await cardRadio(p, "cres", "2");
    const dbl = await logs();
    const pos = l => JSON.stringify(l.map(ops => ops.filter(o => o.k === "text").map(o => [o.t, Math.round(o.x * 100), Math.round(o.y * 100)])));
    check("baseline", "at Double, the Long-form cards have the same text in the same places", pos(std) === pos(dbl), "they differ");
    const shotC = () => p.$eval("#card-canvas", c => c.toDataURL("image/png"));
    const cb = await shotC();
    await cardRadio(p, "cres", "1");
    const ca = await shotC();
    const dc = await p.evaluate(diffDown, [ca, cb]);
    check("baseline", `Long-form card 1 at Double, shrunk to 1080 px, matches Standard (mean difference ${dc.mean.toFixed(2)}; ${dc.big}% of pixels differ by more than 64)`, dc.mean < 3 && dc.big < 1, JSON.stringify(dc));
    await p.context().close();
  }

};
