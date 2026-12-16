// Writes MAP.md, a map of shelfprint.html with line numbers: the file's parts, the stylesheet's sections, the
// page's dialogs, and every section of the script with what's declared in it. The map is for finding your way
// around the page (a person, or an agent that shouldn't have to read 14,000 lines to change one function).
//
//   node map.js            rewrite MAP.md from shelfprint.html
//   node map.js --check    change nothing; fail if MAP.md is out of step with the page
//
// Everything in the map comes from the page itself: the section headers between rows of = and - signs, the
// declarations in the script, and the comments just above them. To improve an entry, improve the page's comment
// and run this again. Don't edit MAP.md by hand.
const fs = require("fs"), path = require("path"), acorn = require("acorn");

const ROOT = path.join(__dirname, "..");
const PAGE = path.join(ROOT, "shelfprint.html");
const MAP = path.join(ROOT, "MAP.md");
const SMALL = 5; // declarations shorter than this many lines are listed together, after the table
const NOTE = 110; // longest note, in characters

const html = fs.readFileSync(PAGE, "utf8");
const lineAt = i => html.slice(0, i).split("\n").length; // 1-based line of a character offset
const lines = html.split("\n");

// ---------- the file's parts ----------
const scriptOpen = html.lastIndexOf("<script>\n"), scriptClose = html.lastIndexOf("</script>");
const styleOpen = html.indexOf("<style>\n"), styleClose = html.indexOf("</style>");
const settingsOpen = html.indexOf("<script>\n"), settingsClose = html.indexOf("</script>");
const bodyOpen = html.indexOf("<body>");
if ([scriptOpen, scriptClose, styleOpen, styleClose, settingsOpen, bodyOpen].some(i => i < 0) || settingsOpen === scriptOpen)
  fail("Couldn't find the page's SETTINGS script, stylesheet, body, and main script.");
const parts = [
  [1, lineAt(settingsOpen) - 1, "Document head: character set, viewport, title, icons"],
  [lineAt(settingsOpen), lineAt(settingsClose), "`SETTINGS`: the starting choices self-hosters edit. Not formatted by Prettier"],
  [lineAt(styleOpen), lineAt(styleClose), "Stylesheet"],
  [lineAt(bodyOpen), lineAt(scriptOpen) - 1, "Page markup: the page shell and the dialogs (most content is drawn by the script)"],
  [lineAt(scriptOpen), lineAt(scriptClose), "The script: everything the page does"],
];

// ---------- the stylesheet's sections (its /* comments */ that start a line) ----------
const cssFrom = lineAt(styleOpen), cssTo = lineAt(styleClose);
const cssMarks = [];
for (let n = cssFrom + 1; n < cssTo; n++) {
  const m = /^\s{0,2}\/\*\s*(.*?)\s*(\*\/)?\s*$/.exec(lines[n - 1]);
  if (m) cssMarks.push([n, clip(m[1].replace(/\*\/.*$/, "").trim())]);
}

// ---------- the dialogs and other fixed elements in the markup ----------
const markup = [];
for (let n = lineAt(bodyOpen) + 1; n < lineAt(scriptOpen); n++) {
  const m = /^( {0,4})<([a-z]+)\b[^>]*\bid="([^"]+)"[^>]*>/.exec(lines[n - 1]);
  if (!m) continue;
  const label = /aria-label="([^"]+)"/.exec(lines[n - 1]) || /role="([^"]+)"/.exec(lines[n - 1]);
  const cls = /class="([^"]+)"/.exec(lines[n - 1]);
  markup.push([n, m[1].length / 2, `#${m[3]}`, `<${m[2]}${cls ? ` class="${cls[1]}"` : ""}>`, label ? label[1] : ""]);
}

// ---------- the script ----------
const jsStart = scriptOpen + "<script>\n".length;
const js = html.slice(jsStart, scriptClose);
const jsLine = lineAt(jsStart) - 1; // add to a line within the script to get a line within the page
const comments = [];
let ast;
try {
  ast = acorn.parse(js, { ecmaVersion: "latest", sourceType: "script", locations: true, onComment: comments });
} catch (e) {
  fail(`Couldn't read the script: ${e.message} (page line ${e.loc ? e.loc.line + jsLine : "?"})`);
}
const top = ast.body[0]?.expression?.callee?.body?.body;
if (!top) fail("Expected the script to be one (function () { ... })(); wrapper.");
const L = node => [node.loc.start.line + jsLine, node.loc.end.line + jsLine];
for (const c of comments) [c.from, c.to] = L(c);

// A section header is a block comment whose first line is a title between rows of = (a section) or - (a part of one).
function header(c) {
  if (c.type !== "Block") return null;
  const m = /^\s*(=|-){10,}\s*(.*?)\s*(?:[=-]{10,}|$)/.exec(c.value.split("\n")[0]);
  if (!m || !m[2]) return null;
  const rest = c.value.split("\n").slice(1).join(" ");
  return { level: m[1] === "=" ? 1 : 2, title: m[2], note: firstSentence(rest), line: c.from };
}
const headers = comments.map(header).filter(Boolean);

// The comment just above a declaration (or on its first line, after it), as one short sentence.
function noteFor(node, prevEnd) {
  const [from] = L(node);
  const above = comments.filter(c => c.to < from && c.from > prevEnd && !header(c));
  let text = "";
  for (let i = above.length - 1, want = from - 1, type = null; i >= 0; i--) {
    const c = above[i];
    // only the comment that touches the declaration, with no blank line or code between: one block comment, or a
    // run of line comments
    if (c.to !== want || (type && (type === "Block" || c.type !== type))) break;
    if (!/^\s*prettier-ignore/.test(c.value)) type = c.type;
    if (!/^\s*prettier-ignore/.test(c.value)) text = c.value + " " + text;
    want = c.from - 1;
  }
  if (!text) {
    const same = comments.find(c => c.type === "Line" && c.from === from && c.start > node.start);
    if (same) text = same.value;
  }
  return firstSentence(text);
}

// What a statement is called in the map: its name, with () for a function, or the start of its code.
function describe(node) {
  const isFn = n => n && /^(FunctionExpression|ArrowFunctionExpression)$/.test(n.type);
  const isModule = n =>
    n && n.type === "CallExpression" && isFn(n.callee) && n.callee.body.type === "BlockStatement" && n.arguments.length === 0;
  if (node.type === "FunctionDeclaration")
    return { name: `${node.async ? "async " : ""}${node.id.name}()`, inner: node.body.body, kind: "fn" };
  if (node.type === "ClassDeclaration") return { name: `class ${node.id.name}`, inner: null, kind: "class" };
  if (node.type === "VariableDeclaration") {
    const d = node.declarations;
    const names = d.map(x => (x.id.type === "Identifier" ? x.id.name : js.slice(x.id.start, x.id.end))).join(", ");
    if (d.length === 1 && isFn(d[0].init))
      return {
        name: `${d[0].init.async ? "async " : ""}${names}()`,
        inner: d[0].init.body.type === "BlockStatement" ? d[0].init.body.body : null,
        kind: "fn",
      };
    if (d.length === 1 && isModule(d[0].init)) return { name: names, inner: d[0].init.callee.body.body, kind: "module" };
    return { name: names, inner: null, kind: "value" };
  }
  // anything else: event wiring, blocks, start-up calls. Named by their code, shortened.
  return { name: codeName(node), inner: null, kind: "code" };
}
function codeName(node) {
  const src = n => js.slice(n.start, n.end).replace(/\s+/g, " ").replace(/ \./g, ".");
  const short = (t, max = 60) => (t.length > max ? t.slice(0, max - 1) + "…" : t);
  if (node.type === "BlockStatement") return "{ … }"; // its note is the comment above it, or the first one inside
  if (node.type === "IfStatement") return `if (${short(src(node.test), 50)}) …`;
  const e = node.type === "ExpressionStatement" ? node.expression : null;
  if (e && e.type === "AssignmentExpression") return `${short(src(e.left))} = …`;
  if (e && e.type === "CallExpression") {
    if (/Function/.test(e.callee.type)) return `(${e.callee.async ? "async " : ""}() => { … })()`;
    const first = e.arguments[0];
    const arg = first && first.type === "Literal" && typeof first.value === "string" ? src(first) : "";
    return `${short(src(e.callee))}(${arg}${arg && e.arguments.length > 1 ? ", " : ""}${e.arguments.length > (arg ? 1 : 0) ? "…" : ""})`;
  }
  return short(src(node));
}

// Builds the entries for a list of statements: each with its lines, name, note, and (for modules and very long
// functions) the entries inside it.
function entries(stmts, depth) {
  let prevEnd = 0;
  return stmts
    .filter(s => s.type !== "EmptyStatement" && !(s.type === "ExpressionStatement" && s.directive))
    .map(s => {
      const [from, to] = L(s);
      const d = describe(s);
      let note = noteFor(s, prevEnd);
      if (!note && s.type === "BlockStatement") {
        const inside = comments.find(c => c.start > s.start && c.end < s.end);
        if (inside && inside.from <= from + 1) note = firstSentence(inside.value);
      }
      const e = { from, to, name: d.name, kind: d.kind, note };
      prevEnd = to;
      const long = to - from >= 150 && (d.kind === "module" || (d.kind === "fn" && to - from >= 400));
      if (d.inner && long && depth === 0) {
        e.inner = entries(d.inner, 1).filter(x => x.kind !== "code" || x.to - x.from + 1 >= SMALL);
        e.parts = headers.filter(h => h.level === 2 && h.line > from && h.line < to);
      }
      return e;
    });
}
const all = entries(top, 0);

// Sections: each = header, holding the - headers after it that aren't inside a module.
const inModule = h => all.some(e => e.inner && h.line > e.from && h.line < e.to);
const sections = [];
for (const h of headers.filter(h => !inModule(h))) {
  if (h.level === 1 || !sections.length) sections.push({ ...h, parts: [], items: [] });
  else sections[sections.length - 1].parts.push({ ...h, items: [] });
}
const lastLine = L(top[top.length - 1])[1];
sections.forEach((s, i) => (s.to = (sections[i + 1]?.line ?? lastLine + 1) - 1));
const opening = { title: "Opening", note: "The CONTENTS comment, the version, and the smallest helpers used everywhere.", line: L(top[0])[0], parts: [], items: [] };
opening.to = sections[0].line - 1;
for (const e of all) {
  const s = [opening, ...sections].filter(s => s.line <= e.from).pop();
  const part = s.parts.filter(p => p.line <= e.from).pop();
  (part || s).items.push(e);
}
for (const s of sections) s.parts.forEach((p, i) => (p.to = (s.parts[i + 1]?.line ?? s.to + 1) - 1));

// ---------- writing it out ----------
const version = /const VERSION = "([^"]+)"/.exec(js)?.[1] || "?";
const out = [];
const w = s => out.push(s);
const span = (a, b) => (a === b ? `${a}` : `${a}–${b}`);
const cell = s => String(s).replace(/\|/g, "\\|");

w("# Map of shelfprint.html");
w("");
w(`For shelfprint.html ${version}. Made by \`node map.js\` in \`tests/\`; don't edit it by hand. The pull request checks fail when it's out of step with the page, so run it whenever the page changes and commit both files.`);
w("");
w("Line numbers are for this version. To change something, find it here, then read only those lines of the page. The notes come from the page's own comments, so a better comment in the page makes a better entry here.");
w("");
w("## The file");
w("");
w("| Lines | What |");
w("|---|---|");
for (const [a, b, what] of parts) w(`| ${span(a, b)} | ${what} |`);
w("");
w("## Stylesheet");
w("");
w("| Line | Section |");
w("|---|---|");
for (const [n, t] of cssMarks) w(`| ${n} | ${cell(t)} |`);
w("");
w("## Page markup");
w("");
w("The fixed elements with an `id`, at the top two levels. Dialogs are `.modal` elements, hidden until opened.");
w("");
w("| Line | id | Element | Label or role |");
w("|---|---|---|---|");
for (const [n, depth, id, el, label] of markup.filter(x => x[1] <= 1))
  w(`| ${n} | ${depth ? "&nbsp;&nbsp;" : ""}\`${id}\` | \`${cell(el)}\` | ${cell(label)} |`);
w("");
w("## Script sections");
w("");
w("| Lines | Section | Parts |");
w("|---|---|---|");
for (const s of [opening, ...sections])
  w(`| ${span(s.line, s.to)} | [${cell(s.title)}](#${anchor(s)}) | ${s.parts.map(p => cell(p.title)).join("; ")} |`);
w("");
w("## Script, section by section");
w("");
w("A name with `()` is a function. Short entries with no comment are listed after each table.");
for (const s of [opening, ...sections]) {
  w("");
  w(`### ${s.title} (${span(s.line, s.to)})`);
  if (s.note) {
    w("");
    w(s.note);
  }
  table(s.items);
  for (const p of s.parts) {
    w("");
    w(`#### ${p.title} (${span(p.line, p.to)})`);
    if (p.note) {
      w("");
      w(p.note);
    }
    table(p.items);
  }
}
const text = out.join("\n") + "\n";

function table(items) {
  const big = items.filter(e => e.to - e.from + 1 >= SMALL || e.inner || e.note);
  const small = items.filter(e => !big.includes(e) && e.kind !== "code");
  if (big.length) {
    w("");
    w("| Lines | Name | Note |");
    w("|---|---|---|");
    for (const e of big) w(`| ${span(e.from, e.to)} | \`${cell(e.name)}\` | ${cell(e.note)} |`);
  }
  if (small.length) {
    w("");
    w("Also: " + small.map(e => `\`${e.name}\` ${e.from}`).join(", ") + ".");
  }
  for (const e of big.filter(e => e.inner)) {
    w("");
    w(`**Inside \`${e.name}\`** (${span(e.from, e.to)})${e.parts.length ? ", in parts: " + e.parts.map(p => `${p.title} (${p.line})`).join("; ") : ""}`);
    const ib = e.inner.filter(x => x.to - x.from + 1 >= SMALL || x.note);
    const is = e.inner.filter(x => !ib.includes(x) && x.kind !== "code");
    if (ib.length) {
      w("");
      w("| Lines | Name | Note |");
      w("|---|---|---|");
      for (const x of ib) w(`| ${span(x.from, x.to)} | \`${cell(x.name)}\` | ${cell(x.note)} |`);
    }
    if (is.length) {
      w("");
      w("Also: " + is.map(x => `\`${x.name}\` ${x.from}`).join(", ") + ".");
    }
  }
}

// GitHub's heading anchors: lower case, punctuation dropped, spaces to hyphens.
function anchor(s) {
  return `${s.title} (${span(s.line, s.to)})`
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .replace(/ /g, "-");
}

function firstSentence(t) {
  t = t.replace(/^\s*\*+/gm, "").replace(/\s+/g, " ").trim();
  const m = /^(.*?\p{L}{2}.*?[.!?])(\s|$)/u.exec(t); // a sentence has a word in it, so "1." is not one
  return clip(m ? m[1] : t);
}
function clip(t) {
  if (t.length <= NOTE) return t;
  const cut = t.slice(0, NOTE - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:(\s]+$/, "") + "…";
}
function fail(msg) {
  console.error(msg);
  process.exit(1);
}

if (process.argv.includes("--check")) {
  const now = fs.existsSync(MAP) ? fs.readFileSync(MAP, "utf8") : "";
  if (now !== text) fail("MAP.md is out of step with shelfprint.html. Run node map.js in tests/ and commit MAP.md.");
  console.log("MAP.md matches shelfprint.html.");
} else {
  fs.writeFileSync(MAP, text);
  console.log(`Wrote MAP.md: ${sections.length} sections, ${all.length} top-level entries, ${text.split("\n").length} lines.`);
}
