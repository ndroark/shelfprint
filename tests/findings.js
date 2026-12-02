// Checks for the findings of the stage 4 review (Passes A to D), each labeled with its finding's ID, plus checks of
// what those passes found working. Run after changing the page:
//   node findings.js [path-to-html]
// FINDINGS=B (or A,D) runs only those passes.
//
// KNOWN lists the findings that aren't fixed yet. Their checks should still show the problem ("known"), and that
// doesn't fail the run. When a pull request fixes a finding, it takes the ID off KNOWN. From then on:
//   - if the problem shows again, the run fails ("back").
// And while an ID is still on KNOWN:
//   - if one of its checks stops showing the problem, the run fails too ("fixed?"). Either the finding is fixed
//     and comes off the list, or the check no longer reaches it and needs updating. That keeps the list honest.
// A "works" check failing, an error on the page, or a check that couldn't run always fails the run.
//
// In Passes A, B, and D, each check describes the problem. In Pass C, it says what should happen ("should: …").
// The checks are in findings/. They run in Chromium only: Pass D reads Chromium's accessibility tree.
// The books are invented or the page's own sample books. Outside requests are blocked or answered by stand-ins.
const { chromium } = require("playwright");
const path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "shelfprint.html"));

// prettier-ignore
const KNOWN = new Set([
  // Pass A: export and image state
  "A-1", "A-2", "A-3", "A-4", "A-5", "A-6", "A-7", "A-8", "A-9",
  // Pass B: data rules and privacy
  "B-1", "B-2", "B-3", "B-4", "B-5", "B-6", "B-7", "B-8", "B-9", "B-10",
  "B-11", "B-12", "B-13", "B-14", "B-15", "B-16", "B-17", "B-18", "B-19", "B-20",
  // Pass C: layout and drawing
  "C-1", "C-2", "C-3", "C-4", "C-5", "C-6", "C-7",
  // Pass D: page interface and accessibility
  "D-1", "D-2", "D-3", "D-4", "D-5", "D-6", "D-7", "D-8", "D-9", "D-10",
  "D-11", "D-12", "D-13", "D-14", "D-15", "D-16", "D-17"
]);
const ALL_PASSES = [
  ["Pass A: export and image state", "./findings/passA.js"],
  ["Pass B: data rules and privacy", "./findings/passB.js"],
  ["Pass C: layout and drawing", "./findings/passC.js"],
  ["Pass D: page interface and accessibility", "./findings/passD.js"]
];
const only = (process.env.FINDINGS || "").toUpperCase().split(/[\s,]+/).filter(Boolean);
const PASSES = only.length ? ALL_PASSES.filter(([name]) => only.includes(name[5])) : ALL_PASSES;

const n = { known: 0, fixed: 0, works: 0 }, failures = [];
const line = (tag, id, what, got) => console.log(`  ${tag.padEnd(7)} ${id.padEnd(6)} ${what}${got !== undefined && got !== "" ? `\n                 got: ${String(got).slice(0, 400)}` : ""}`);
const fail = (tag, id, what, got) => { line(tag, id, what, got); failures.push(`${id} ${what}`); };
const baseId = id => (String(id).match(/^[A-D]-\d+/) || [id])[0];
const seen = new Set();

const harness = {
  HTML,
  bug(id, what, present, got) {
    const k = baseId(id), known = KNOWN.has(k);
    seen.add(k);
    if (present && known) { n.known++; line("known", id, what); }
    else if (!present && !known) { n.fixed++; line("ok", id, `fixed: ${what}`); }
    else if (present) fail("BACK", id, `${what} (${k} was fixed, and this has come back)`, got);
    else fail("FIXED?", id, `no longer shows: ${what}. If ${k} is fixed, take it off KNOWN in findings.js; if not, this check needs updating`, got);
  },
  works(what, ok, got) {
    if (ok) { n.works++; line("ok", "works", what); }
    else fail("FAIL", "works", what, got);
  },
  pageError: (where, msg) => fail("FAIL", "-", `no errors on the page (${where})`, msg),
  error: (where, e) => fail("FAIL", "-", `${where} couldn't run`, e.message.split("\n")[0])
};

(async () => {
  const t0 = Date.now();
  harness.browser = await chromium.launch();
  for (const [name, file] of PASSES) {
    console.log(`\n=== ${name}`);
    try { await require(file)(harness); } catch (e) { harness.error(name, e); }
  }
  await harness.browser.close();
  [...KNOWN].filter(k => PASSES.some(([name]) => name[5] === k[0]) && !seen.has(k)).forEach(k => fail("FAIL", k, "is on the known list, but no check for it ran"));
  console.log(`\n${n.known} checks show findings on the known list, ${n.fixed} checks of fixed findings hold, and ${n.works} works checks hold (${Math.round((Date.now() - t0) / 1000)} s).`);
  console.log(`${KNOWN.size} findings on the known list.`);
  if (failures.length) { console.log(`\n${failures.length} failed:`); failures.forEach(f => console.log("  " + f)); }
  else console.log("All as expected.");
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
