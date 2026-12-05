// Pass A (export and image state) of the stage 4 review: a check for each finding, labeled with its ID.
// Run by ../findings.js, not on its own. Each check reports whether the problem it describes is there.
// The books are invented. Outside requests are blocked or answered by stand-ins.
const path = require("path");
const fs = require("fs");
const zlib = require("zlib");
const crypto = require("crypto");

module.exports = async ({ browser: B, HTML, bug, error, pageError }) => {

const csv = rows => rows.map(r => r.map(v => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(",")).join("\n");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha = b => crypto.createHash("sha1").update(b).digest("hex").slice(0, 10);
const report = (id, present, what, got) => bug(id, what, present, typeof got === "string" ? got : JSON.stringify(got));

// a solid-colour PNG, for a stand-in cover
function png(w, h, [r, g, b]) {
  const row = Buffer.alloc(1 + w * 3);
  for (let x = 0; x < w; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xffffffff; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const RED = png(200, 300, [220, 20, 20]);

// files in a stored ZIP: [{name, size, sha, dims}]
function zipEntries(buf) {
  const out = [];
  for (let i = 0; i + 30 < buf.length; ) {
    if (buf.readUInt32LE(i) !== 0x04034b50) break;
    const n = buf.readUInt32LE(i + 18), nl = buf.readUInt16LE(i + 26), xl = buf.readUInt16LE(i + 28), d = i + 30 + nl + xl;
    const data = buf.subarray(d, d + n);
    out.push({ name: buf.toString("utf8", i + 30, i + 30 + nl), sha: sha(data), dims: `${data.readUInt32BE(16)}×${data.readUInt32BE(20)}` });
    i = d + n;
  }
  return out;
}

const browser = B;
// a page with the log loaded. opts: {init: fn for addInitScript, route: fn(route) or null}
async function open(text, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  if (opts.init) await ctx.addInitScript(opts.init);
  const p = await ctx.newPage();
  p.on("pageerror", e => pageError("Pass A", e.message));
  await p.route(/^https?:\/\//, opts.route || (r => r.abort()));
  await p.goto("file://" + HTML + (opts.hash || ""));
  await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
  await p.waitForTimeout(700);
  return p;
}
const go = async (p, h) => { await p.evaluate(h => (location.hash = h), h); await p.waitForTimeout(400); };
const shareReady = async p => { await p.waitForTimeout(150); await p.waitForFunction(() => !document.querySelector("#share-dl").disabled, null, { timeout: 30000 }); await p.waitForTimeout(100); };
const cardReady = async p => { await p.waitForTimeout(300); await p.waitForFunction(() => document.querySelector("#card-status").textContent !== "Making the card…", null, { timeout: 30000 }); await p.waitForTimeout(150); };
const status = (p, sel = "#share-status") => p.$eval(sel, e => e.textContent);
const openBookCard = async (p, title) => {
  await p.evaluate(() => document.querySelector("#cardm:not([hidden]) [data-close]")?.click());
  await p.evaluate(() => document.querySelector("#bookm:not([hidden]) [data-close]")?.click());
  await p.waitForTimeout(200);
  await p.click(".finder-in"); await p.fill(".finder-in", ""); await p.keyboard.type(title); await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  await p.click("#bookm-card"); await cardReady(p);
};
// record what a page draws: text, and the address of each image put on a canvas
const RECORD = () => {
  window.__texts = []; window.__imgs = [];
  const f = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { window.__texts.push(String(t)); return f.call(this, t, ...r); };
  const d = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...r) { if (img && img.src) window.__imgs.push(img.src); return d.call(this, img, ...r); };
};
// a phone-like share sheet: canShare says yes, share records the files it was given
const SHARE_STUB = () => {
  navigator.canShare = () => true;
  window.__shared = [];
  navigator.share = async d => {
    const files = await Promise.all((d.files || []).map(async f => { const b = new Uint8Array(await f.arrayBuffer()); let h = 0; for (let i = 0; i < b.length; i += 7) h = (h * 31 + b[i]) >>> 0; return { name: f.name, size: f.size, h }; }));
    window.__shared.push({ title: d.title, files });
  };
};

const SLOW_PNG = () => { const t = HTMLCanvasElement.prototype.toBlob; HTMLCanvasElement.prototype.toBlob = function (cb, ...r) { t.call(this, b => setTimeout(() => cb(b), 600), ...r); }; };
const S = {};

/* A-8: "Try cover through proxy" on one book, then another book's card opens before the proxy answers */
S.proxy = async () => {
  console.log("\nA-8 proxied cover lands on the next book's card");
  const HEAD = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Cover URL"];
  const log = csv([HEAD, ["Proxy Alpha", "Hale, Ann", "Finished", "2025-03-01", "2025-03-05", 4, "https://blocked.example/alpha.jpg"], ["Plain Beta", "Okoro, Bea", "Finished", "2025-03-06", "2025-03-09", 4, ""]]);
  const p = await open(log, {
    init: RECORD,
    route: async r => {
      if (/images\.weserv\.nl/.test(r.request().url())) { await sleep(2500); return r.fulfill({ status: 200, contentType: "image/png", headers: { "access-control-allow-origin": "*" }, body: RED }); }
      return r.abort();
    }
  });
  p.on("requestfailed", r => /weserv/.test(r.url()) && console.log("    weserv request failed:", r.failure()?.errorText));
  p.on("requestfinished", r => /weserv/.test(r.url()) && console.log("    weserv request finished"));
  await openBookCard(p, "Proxy Alpha");
  const proxyShown = await p.$eval("#card-proxy", b => !b.hidden && !b.closest("[hidden]"));
  console.log("    Proxy Alpha: proxy button shown:", proxyShown, "| status:", await status(p, "#card-status"));
  await p.click("#card-proxy");
  await p.waitForTimeout(100);
  await p.keyboard.press("Escape");
  await openBookCard(p, "Plain Beta");
  const before = await status(p, "#card-status");
  await p.evaluate(() => (window.__imgs = []));
  await p.waitForTimeout(3500);
  const after = await status(p, "#card-status");
  const drewProxy = await p.evaluate(() => window.__imgs.filter(u => /weserv/.test(u)).length);
  const title = await p.$eval("#cardm h2, #cardm [id$=-h]", e => e.textContent).catch(() => "");
  console.log("    Plain Beta status before:", JSON.stringify(before));
  console.log("    Plain Beta status after: ", JSON.stringify(after));
  report("A-8", drewProxy === 0 && /didn’t work/.test(after), "Alpha's proxy fetch worked, but Beta's card now says it didn't (and Beta has no cover to fetch)", `weserv images drawn on Beta's card: ${drewProxy}; Beta's status: ${after}`);
  await p.context().close();
};

/* Year logs with ratings, covers that answer slowly, for set exports that take a while */
const YH = ["Title", "Author", "Status", "Genre", "Rating", "Format", "Page count", "Start date", "End date", "Cover URL"];
const yearRows = (y, n, prefix) => Array.from({ length: n }, (_, i) => [`${prefix} ${i + 1}`, ["Hale, Ann", "Okoro, Bea", "Lind, Mo"][i % 3], "Finished", i % 2 ? "Fantasy" : "Literary", [5, 4.5, 4, 3.5][i % 4], "Print", 200 + i * 7, `${y}-${String(1 + (i % 12)).padStart(2, "0")}-01`, `${y}-${String(1 + (i % 12)).padStart(2, "0")}-${String(3 + (i % 20)).padStart(2, "0")}`, `https://slow.example/${prefix.replace(/\s/g, "")}-${i}.jpg`]);
const slowRoute = ms => async r => { if (/slow\.example/.test(r.request().url())) await sleep(ms); r.abort(); };

/* A-1: Share all is got ready, and top picks change while it's being made: the old set is offered */
S.picks = async () => {
  console.log("\nA-1 Share all offers a set made before the top picks changed");
  const log = csv([YH, ...yearRows(2025, 14, "Year Book")]);
  const p = await open(log, { init: SHARE_STUB, route: slowRoute(900) });
  await go(p, "year");
  await p.click("#wrap-open"); await shareReady(p);
  // show the top reads image, where the picker is
  await p.$$eval("#w-list li", ls => ls[1].querySelector(".nm").click()); await shareReady(p);
  const nameBefore = await p.$$eval("#w-list li .nm", b => b[1].firstChild.textContent);
  // start Share all, then pick a book while the images are being made
  await p.evaluate(() => document.querySelector("#share-native").click());
  await p.waitForTimeout(150);
  await p.$$eval("#w-basis .w-pick-list input", is => is[is.length - 1].click());
  const nameAfter = await p.$$eval("#w-list li .nm", b => b[1].firstChild.textContent);
  await p.waitForFunction(() => /ready|Share all/.test(document.querySelector("#share-status").textContent + document.querySelector("#share-native").textContent) && !document.querySelector("#share-native").disabled, null, { timeout: 60000 });
  await p.waitForTimeout(300);
  const btn = await p.$eval("#share-native", b => b.textContent), st = await status(p);
  console.log(`    image 2 was "${nameBefore}", now "${nameAfter}" | button: "${btn}" | status: "${st}"`);
  if (/^Share \d+ images$/.test(btn)) {
    await p.click("#share-native"); await p.waitForTimeout(500);
    // a fresh set, made with the choices as they are now: a redraw clears the ready set, then Share all again
    await p.click("#w-next"); await shareReady(p); await p.click("#w-prev"); await shareReady(p);
    await p.click("#share-native");
    await p.waitForFunction(() => /^Share \d+ images$/.test(document.querySelector("#share-native").textContent), null, { timeout: 60000 });
    await p.click("#share-native"); await p.waitForTimeout(500);
    const sh = await p.evaluate(() => window.__shared);
    const a = sh[0].files, b = sh[1].files;
    const diff = a.map((f, i) => (b[i] && f.h !== b[i].h ? f.name : null)).filter(Boolean);
    report("A-1", diff.length > 0, "the set offered after the pick changed differs from a set made with the choices on screen", `files that differ: ${diff.join(", ")}`);
  } else report("A-1", false, "Share all was offered for the set made before the change", btn);
  await p.context().close();
};

/* A-2: typing a heading (or a note), then Download all (ZIP) before the 350 ms pause is up */
S.headzip = async () => {
  console.log("\nA-2 ZIP during the heading pause");
  const log = csv([YH, ...yearRows(2025, 6, "Month Book").map(r => { r[7] = "2025-11-01"; r[8] = "2025-11-20"; return r; })]);
  const p = await open(log, { init: RECORD });
  await go(p, "nov");
  await p.click("#share-open"); await shareReady(p);
  await p.click("#w-head-in");
  await p.keyboard.type("Brand new heading", { delay: 5 });
  const zipOn = await p.$eval("#share-zip", b => !b.disabled);
  report("A-2", zipOn, "Download all (ZIP) is on while the typed heading isn't applied yet", { zipEnabled: zipOn });
  // once it's back on, a ZIP has the new heading
  await p.waitForFunction(() => !document.querySelector("#share-zip").disabled, null, { timeout: 30000 });
  await p.evaluate(() => (window.__texts = []));
  const dl = p.waitForEvent("download", { timeout: 60000 });
  await p.evaluate(() => document.querySelector("#share-zip").click()); // a tap that doesn't move focus
  await dl;
  await p.waitForTimeout(600);
  const texts = await p.evaluate(() => window.__texts);
  report("A-2", !texts.includes("Brand new heading") || texts.includes("November 2025"), "a ZIP started once the button is back on doesn't have the new heading", [...new Set(texts)].slice(0, 6));
  await p.context().close();
};

/* A-2b: the same with the note: typing the first words, then Download all (ZIP) */
S.notezip = async () => {
  console.log("\nA-2b ZIP during the note pause");
  const log = csv([YH, ...yearRows(2025, 6, "Month Book").map(r => { r[7] = "2025-11-01"; r[8] = "2025-11-20"; return r; })]);
  const p = await open(log, { init: RECORD });
  await go(p, "nov");
  await p.click("#share-open"); await shareReady(p);
  const i = await p.$$eval("#w-list li .nm", b => b.findIndex(x => /Notes/.test(x.textContent)));
  await p.$$eval("#w-list li", (ls, i) => ls[i].querySelector("input").click(), i); await shareReady(p);
  await p.click("#w-note-in"); await p.keyboard.type("A month of rivers", { delay: 5 });
  const zipOn = await p.$eval("#share-zip", b => !b.disabled);
  report("A-2b", zipOn, "Download all (ZIP) is on while the typed note isn't applied yet", { zipEnabled: zipOn });
  await p.waitForFunction(() => !document.querySelector("#share-zip").disabled, null, { timeout: 30000 });
  const dl = p.waitForEvent("download", { timeout: 60000 });
  await p.evaluate(() => document.querySelector("#share-zip").click());
  const d = await dl, entries = zipEntries(fs.readFileSync(await d.path()));
  await p.waitForTimeout(800);
  const pos = await p.$eval("#w-pos", e => e.textContent);
  report("A-2b", !(entries.length === 3 && /of 3/.test(pos)), "a ZIP started once the button is back on leaves the notes image out", { zip: entries.map(e => e.name), preview: pos });
  await p.context().close();
};

/* A-10, A-11: a download's file is kept long enough for a slow answer to Safari's prompt; closed dialogs let go */
S.release = async () => {
  console.log("\nA-10 and A-11 a download's file, and what closed dialogs keep");
  const log = csv([YH, ...yearRows(2025, 6, "Month Book").map(r => { r[7] = "2025-11-01"; r[8] = "2025-11-20"; return r; })]);
  const p = await open(log, { init: () => { window.__revoked = []; const r = URL.revokeObjectURL; URL.revokeObjectURL = u => { window.__revoked.push([u, performance.now()]); return r.call(URL, u); }; } });
  await go(p, "nov");
  await p.click("#share-open"); await shareReady(p);
  const t0 = await p.evaluate(() => performance.now());
  const dl = p.waitForEvent("download"); await p.click("#share-dl"); await dl;
  await p.waitForTimeout(6000);
  const early = await p.evaluate(t0 => window.__revoked.filter(([u, t]) => u.startsWith("blob:") && t - t0 < 6000).length, t0);
  report("A-10", early > 0, "the downloaded file's address is let go within 6 seconds, before a slow answer to Safari's download prompt", { revokedEarly: early });
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  const share = await p.$eval("#share-canvas", c => `${c.width}×${c.height}`);
  report("A-11", share !== "0×0", "the image dialog's preview canvas is kept after the dialog closes", share);
  await p.context().close();
};

/* A-3: Download this image, then Next before the PNG is made: the file is named for the next image */
S.dlname = async () => {
  console.log("\nA-3 Download this image takes its file name after the PNG is made");
  const log = csv([YH, ...yearRows(2025, 6, "Month Book").map(r => { r[7] = "2025-11-01"; r[8] = "2025-11-20"; return r; })]);
  const p = await open(log);
  await go(p, "nov");
  await p.click("#share-open"); await shareReady(p);
  await p.$eval("input[name=sres][value='2']", i => i.click()); await shareReady(p);
  const dl = p.waitForEvent("download", { timeout: 60000 });
  await p.evaluate(() => { document.querySelector("#share-dl").click(); document.querySelector("#w-next").click(); });
  const d = await dl, first = fs.readFileSync(await d.path());
  await shareReady(p);
  const pos = await p.$eval("#w-pos", e => e.textContent);
  // the same image 1, downloaded on its own
  await p.click("#w-prev"); await shareReady(p);
  const dl1 = p.waitForEvent("download"); await p.click("#share-dl"); const d1 = await dl1, one = fs.readFileSync(await d1.path());
  await p.click("#w-next"); await shareReady(p);
  const dl2 = p.waitForEvent("download"); await p.click("#share-dl"); const d2 = await dl2, two = fs.readFileSync(await d2.path());
  console.log(`    raced: ${d.suggestedFilename()} ${sha(first)} | image 1 alone: ${d1.suggestedFilename()} ${sha(one)} | image 2 alone: ${d2.suggestedFilename()} ${sha(two)} | now showing: ${pos}`);
  report("A-3", d.suggestedFilename() !== d1.suggestedFilename() && sha(first) === sha(one), "the file holds image 1 but is named for image 2", `${d.suggestedFilename()} = ${sha(first)} (image 1 is ${sha(one)})`);
  // the same race in a Long-form card set: Download this card, then a thumbnail
  const para = k => `Paragraph ${k}. ` + "The river kept its own counsel, and the town learned to listen to it in the long evenings after the floods. ".repeat(6);
  const FL = csv([["Title", "Author", "Status", "Start date", "End date", "Rating", "Freeform thoughts"], ["Long Review", "Hale, Ann", "Finished", "2025-03-01", "2025-03-09", 4, [1, 2, 3, 4, 5, 6].map(para).join("\n\n")]]);
  const q = await open(FL);
  await openBookCard(q, "Long Review");
  await q.$eval("input[name=cres][value='2']", i => i.click()); await cardReady(q);
  await q.$eval("input[name=clayout][value=long]", i => i.click()); await cardReady(q);
  const cdl = q.waitForEvent("download", { timeout: 60000 });
  await q.evaluate(() => { document.querySelector("#card-dl").click(); document.querySelectorAll("#card-thumbs button")[1].click(); });
  const cd = await cdl, cfirst = fs.readFileSync(await cd.path());
  await q.waitForFunction(() => !document.querySelector("#card-zip").disabled, null, { timeout: 60000 });
  await q.evaluate(() => document.querySelectorAll("#card-thumbs button")[0].click());
  const c1 = q.waitForEvent("download"); await q.click("#card-dl"); const cd1 = await c1, cone = fs.readFileSync(await cd1.path());
  console.log(`    card raced: ${cd.suggestedFilename()} ${sha(cfirst)} | card 1 alone: ${cd1.suggestedFilename()} ${sha(cone)}`);
  report("A-3b", cd.suggestedFilename() !== cd1.suggestedFilename() && sha(cfirst) === sha(cone), "a Long-form card set: card 1's PNG named as card 2", `${cd.suggestedFilename()} = ${sha(cfirst)} (card 1 is ${sha(cone)})`);
  await p.context().close(); await q.context().close();
};

/* A-5: a ZIP started for one month keeps reporting in the next month's dialog */
S.crossdialog = async () => {
  console.log("\nA-5 a ZIP for November writes its progress and result into October's dialog");
  const rows = [...yearRows(2025, 6, "Nov Book").map(r => { r[7] = "2025-11-01"; r[8] = "2025-11-20"; return r; }), ...yearRows(2025, 4, "Oct Book").map(r => { r[7] = "2025-10-01"; r[8] = "2025-10-20"; r[9] = ""; return r; })];
  const p = await open(csv([YH, ...rows]), { route: slowRoute(700), init: SLOW_PNG });
  await go(p, "nov");
  await p.click("#share-open"); await shareReady(p);
  await p.$$eval("#w-list li", ls => ls.forEach(l => { const i = l.querySelector("input"); if (!i.checked && !i.disabled) i.click(); }));
  await shareReady(p);
  const dl = p.waitForEvent("download", { timeout: 60000 });
  await p.click("#share-zip");
  await p.waitForTimeout(100);
  await p.keyboard.press("Escape");
  await go(p, "oct");
  await p.click("#share-open");
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) { seen.add(await status(p)); await p.waitForTimeout(100); }
  const zipOff = await p.$eval("#share-zip", b => b.disabled);
  const d = await dl;
  const h = await p.$eval("#share-h", e => e.textContent), pos = await p.$eval("#w-pos", e => e.textContent);
  const lines = [...seen].filter(Boolean);
  console.log(`    dialog: ${h}, ${pos} | statuses seen: ${JSON.stringify(lines)} | ${d.suggestedFilename()}`);
  report("A-5", lines.some(s => /Making image|my-month-in-books-2025-11/.test(s)), "October's dialog shows November's ZIP progress and result", lines.filter(s => /Making image|2025-11/.test(s)).slice(-2));
  await p.context().close();
};

/* A-6: Share all made, then "One image" chosen while it was being made */
S.sharemode = async () => {
  console.log("\nA-6 'Share 6 images' on the One image dialog shares one image");
  const log = csv([YH, ...yearRows(2025, 6, "Month Book").map(r => { r[7] = "2025-11-01"; r[8] = "2025-11-20"; return r; })]);
  const p = await open(log, { init: `(${SHARE_STUB})();(${SLOW_PNG})();`, route: slowRoute(900) });
  await go(p, "nov");
  await p.click("#share-open"); await shareReady(p);
  await p.$$eval("#w-list li", ls => ls.forEach(l => { const i = l.querySelector("input"); if (!i.checked && !i.disabled) i.click(); }));
  await shareReady(p);
  await p.click("#share-native");
  await p.waitForTimeout(100);
  await p.$eval("input[name=smode][value=single]", i => i.click());
  await p.waitForFunction(() => !document.querySelector("#share-native").disabled && !document.querySelector("#share-dl").disabled, null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  const btn = await p.$eval("#share-native", b => b.textContent), st = await status(p), mode = await p.$eval("input[name=smode]:checked", i => i.value);
  await p.click("#share-native"); await p.waitForTimeout(500);
  const sh = await p.evaluate(() => window.__shared);
  console.log(`    mode: ${mode} | button: "${btn}" | status: "${st}" | shared: ${JSON.stringify(sh.map(s => s.files.map(f => f.name)))}`);
  report("A-6", mode === "single" && /images/.test(btn) && sh[0]?.files.length === 1, "the One image dialog's button says it shares a set, and shares one image", { btn, shared: sh[0]?.files.length });
  await p.context().close();
};

/* A-4: typing on a Long-form card, then closing the dialog before the pause is up: the set is drawn after it closed */
S.afterclose = async () => {
  console.log("\nA-4 a Long-form set is drawn and kept after the card dialog closes");
  const para = k => `Paragraph ${k}. ` + "The river kept its own counsel, and the town learned to listen to it in the long evenings after the floods. ".repeat(6);
  const FL = csv([["Title", "Author", "Status", "Start date", "End date", "Rating", "Freeform thoughts"], ["Long Review", "Hale, Ann", "Finished", "2025-03-01", "2025-03-09", 4, [1, 2, 3, 4, 5, 6].map(para).join("\n\n")]]);
  const p = await open(FL);
  await openBookCard(p, "Long Review");
  await p.$eval("input[name=cres][value='2']", i => i.click()); await cardReady(p);
  await p.$eval("input[name=cwords][value=excerpt]", i => i.click()); await cardReady(p);
  await p.waitForFunction(() => !document.querySelector("#card-zip").disabled, null, { timeout: 60000 });
  await p.click("#c-excerpt"); await p.keyboard.press("End"); await p.keyboard.type(" More.");
  await p.keyboard.press("Escape");
  const right = await p.$$eval("#card-thumbs button", b => b.length);
  await p.waitForTimeout(2500);
  const later = await p.$$eval("#card-thumbs button", b => b.length);
  const hidden = await p.$eval("#cardm", m => m.hidden), cv = await p.$eval("#card-canvas", c => `${c.width}×${c.height}`);
  console.log(`    dialog hidden: ${hidden} | thumbnails right after closing: ${right}, 2.5 s later: ${later} | preview canvas ${cv}`);
  report("A-4", hidden && right === 0 && later > 0, "the card set is redrawn into the closed dialog, and its pages are kept", { thumbsAfterClose: later, canvas: cv });
  report("A-11", cv !== "0×0", "the book card's preview canvas is kept after the dialog closes", cv);
  await p.context().close();
};

/* A-7: the heading box carries one year's heading into another year's set */
S.yearhead = async () => {
  console.log("\nA-7 the heading box shows 2025's heading in 2024's set");
  const p = await open(csv([YH, ...yearRows(2025, 8, "New Book").map(r => ((r[9] = ""), r)), ...yearRows(2024, 8, "Old Book").map(r => ((r[9] = ""), r))]), { init: RECORD });
  const offYear = async () => { await p.$$eval("#w-list li", ls => ls[0].querySelector("input").click()); await shareReady(p); };
  await go(p, "2024-year");
  await p.click("#wrap-open"); await shareReady(p); await offYear();
  await p.click("#share [data-close]"); await p.waitForTimeout(250);
  await go(p, "2025-year");
  await p.click("#wrap-open"); await shareReady(p); await offYear();
  await p.fill("#w-head-in", "Best of 2025"); await p.keyboard.press("Tab"); await shareReady(p);
  await p.click("#share [data-close]"); await p.waitForTimeout(250);
  await go(p, "2024-year");
  await p.evaluate(() => (window.__texts = []));
  await p.click("#wrap-open"); await shareReady(p);
  const box = await p.$eval("#w-head-in", i => i.value), how = await p.$eval("#w-head .howto", e => e.textContent), reset = await p.$eval("#w-head-reset", b => !b.hidden);
  const drawn = await p.evaluate(() => window.__texts.filter(t => /Best of|top reads|five-star/i.test(t)));
  const pos = await p.$eval("#w-pos", e => e.textContent);
  console.log(`    2024 set, ${pos} | heading box: "${box}" (${how.trim()}) reset shown: ${reset} | headings drawn: ${JSON.stringify(drawn)}`);
  report("A-7", box === "Best of 2025" && !drawn.includes("Best of 2025"), "2024's dialog shows 2025's heading in the box, while the image has 2024's", { box, drawn });
  await p.context().close();
};

/* A-9: words typed for one card show on another card for the same title and author (a reread) */
S.reread = async () => {
  console.log("\nA-9 words typed for one read's card appear on the reread's card");
  const HEAD = ["Title", "Author", "Status", "Start date", "End date", "Rating", "Reread?"];
  const p = await open(csv([HEAD, ["Twice Told", "Hale, Ann", "Finished", "2024-02-01", "2024-02-10", 4, ""], ["Twice Told", "Hale, Ann", "Finished", "2025-11-20", "2025-11-26", 5, "TRUE"]]), { init: RECORD });
  await go(p, "2024-year");
  await p.evaluate(() => [...document.querySelectorAll("button.book")].find(b => /Twice Told/.test(b.textContent)).click()); await p.waitForTimeout(300);
  await p.click("#bookm-card"); await cardReady(p);
  await p.$eval("input[name=cwords][value=excerpt]", i => i.click());
  await p.fill("#c-excerpt", "Loved it the first time."); await cardReady(p);
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  // the reread, still being read: from the finder, which lists books in progress
  await go(p, "2025-year");
  await p.click(".finder-in"); await p.fill(".finder-in", "Twice Told"); await p.waitForTimeout(300);
  const opts = await p.$$eval(".finder-list li, .finder [role=option]", ls => ls.map(l => l.textContent)).catch(() => []);
  console.log("    finder:", JSON.stringify(opts));
  console.log("    options:", JSON.stringify(await p.$$eval(".finder-opt", ls => ls.map(l => l.textContent))));
  await p.$$eval(".finder-opt", ls => (ls.find(l => !/February/.test(l.textContent)) || ls[0]).click()); await p.waitForTimeout(300);
  const which = await p.$eval("#bookm-body", e => e.innerText.slice(0, 160)).catch(() => "");
  await p.evaluate(() => (window.__texts = []));
  await p.click("#bookm-card"); await cardReady(p);
  const words = await p.$eval("input[name=cwords]:checked", i => i.value), box = await p.$eval("#c-excerpt", t => t.value);
  const drawn = await p.evaluate(() => window.__texts.some(t => /first/.test(t)));
  console.log(`    details: ${JSON.stringify(which)} | text choice: ${words} | box: "${box}" | on the image: ${drawn}`);
  report("A-9", drawn, "the other read's words are on this card by default", { words, box });
  await p.context().close();
};

for (const [k, fn] of Object.entries(S)) {
  try { await fn(); } catch (e) { error(`Pass A, ${k}`, e); }
}
};
