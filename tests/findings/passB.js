// Pass B (data rules and privacy) of the stage 4 review: a check for each finding, labeled with its ID, and checks of
// what works. Run by ../findings.js, not on its own. The books are invented. Outside requests are blocked.

const csv = rows =>
  rows.map(r => r.map(v => (/[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : (v ?? ""))).join(",")).join("\n");
const show = v => JSON.stringify(v);

module.exports = async ({ browser, HTML, bug, works: ok, pageError }) => {
  const open = async (text, tz) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...(tz ? { timezoneId: tz } : {}) });
    await ctx.addInitScript(() => {
      window.__texts = [];
      const f = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (t, ...r) {
        window.__texts.push(String(t));
        return f.call(this, t, ...r);
      };
    });
    const p = await ctx.newPage();
    p.on("pageerror", e => pageError("Pass B", e.message));
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto("file://" + HTML);
    await p.setInputFiles("#file", { name: "log.csv", mimeType: "text/csv", buffer: Buffer.from(text) });
    await p.waitForTimeout(700);
    return p;
  };
  const go = async (p, h) => { await p.evaluate(h => (location.hash = h), h); await p.waitForTimeout(350); };
  const tiles = p => p.$$eval(".tiles .tile", ts => ts.map(t => ({ v: t.querySelector(".v").textContent, l: t.querySelector(".l").textContent, n: t.querySelector(".n").innerText.replace(/\n/g, " | ") })));
  const tile = async (p, l) => (await tiles(p)).find(t => t.l === l);
  const mainText = p => p.$eval("#main", e => e.innerText);
  const report = async p => {
    const b = await p.$(".report button");
    if (!b) return "";
    if ((await b.textContent()) === "Show which") { await b.click(); await p.waitForTimeout(200); }
    return p.$eval(".report", e => e.innerText.replace(/\n+/g, " | "));
  };
  // which month of which year each finished book is counted in, as the page's month views show it
  const placements = async p => {
    const years = await p.$$eval("#tabs select option", os => os.map(o => +o.value)).then(y => (y.length ? y : null));
    const ys = years || [+(await p.$eval("#tabs .tab.year", t => t.textContent))];
    const out = {};
    for (const y of ys)
      for (const m of ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]) {
        await go(p, `${y}-${m}`);
        (await p.$$eval("#main .shelf .btitle", ts => ts.map(t => t.textContent))).forEach(t => (out[t] = [...(out[t] || []), `${y}-${m}`]));
      }
    return out;
  };
  const shareReady = async p => {
    await p.waitForTimeout(150);
    await p.waitForFunction(() => !document.querySelector("#share-dl").disabled || /Turn on at least one/.test(document.querySelector("#share-status").textContent), null, { timeout: 20000 });
    await p.waitForTimeout(120);
  };
  const texts = p => p.evaluate(() => window.__texts.filter(t => !["K", "Heading", "Sub"].includes(t)));
  const openDialog = async (p, mode) => {
    await ((await p.$("#wrap-open")) || (await p.$("#share-open"))).click();
    await shareReady(p);
    await p.$eval(`input[name=smode][value=${mode}]`, i => i.click());
    await shareReady(p);
  };
  const closeDialog = async p => { await p.click("#share [data-close]"); await p.waitForTimeout(250); };
  const redraw = async p => {
    await p.evaluate(() => { window.__texts = []; document.querySelector('input[name="stheme"]:checked').dispatchEvent(new Event("change")); });
    await shareReady(p);
    return texts(p);
  };
  const allOn = async p => {
    const n = await p.$$eval("#w-list li", ls => ls.length);
    for (let i = 0; i < n; i++) {
      const can = await p.$$eval("#w-list li", (ls, i) => !ls[i].classList.contains("na") && !ls[i].querySelector("input").checked, i);
      if (can) { await p.$$eval("#w-list li", (ls, i) => ls[i].querySelector("input").click(), i); await shareReady(p); }
    }
  };
  // every image of the open set: [{pos, texts, basis, status}]
  const images = async p => {
    const out = [];
    const total = +((await p.$eval("#w-pos", e => e.textContent)).match(/of (\d+)/) || [0, 1])[1];
    for (let i = 0; i < total; i++) {
      await p.evaluate(i => {
        window.__texts = [];
        const n = document.querySelector("#w-next"), pr = document.querySelector("#w-prev");
        for (let k = 0; k < 80 && !pr.disabled; k++) pr.click();
        for (let k = 0; k < i && !n.disabled; k++) n.click();
        if (i === 0) document.querySelector('input[name="stheme"]:checked').dispatchEvent(new Event("change"));
      }, i);
      await shareReady(p);
      out.push({ pos: await p.$eval("#w-pos", e => e.textContent), texts: await texts(p), basis: await p.$eval("#w-basis", e => e.textContent), status: await p.$eval("#share-status", e => e.textContent) });
    }
    return out;
  };
  const find = (ims, re) => ims.find(im => re.test(im.pos));

  // ---------------------------------------------------------------------------------------------------------------
  console.log("Baseline: a small log counted by hand (rereads, Month read without End date, a book started the year before, December with a January End date, DNF, Paused, Reading, no year)");
  {
    const H = ["Title","Author","Status","Start date","End date","Month read","Year read","Genre","Rating","Format","Page count","Audio length","Listening speed","Reread?","Tags","Publication year"];
    const R = [
      ["Alpha","Hale, Ann","Finished","2025-01-02","2025-01-10","","","Literary",4,"Print",300,"","","","river, grief",1990],
      ["Bravo","Okoro, Bea","Finished","2024-12-20","2025-01-05","","","Fantasy",3,"Print",200,"","","","river",2001],
      ["Charlie","Lind, Mo","Finished","2025-12-20","2026-01-03","December","","Literary",5,"Print",150,"","","","grief",2015],
      ["Delta","Hale, Ann","Finished","","","November",2025,"Fantasy",4.5,"Print",100,"","","","river",2020],
      ["Echo","Okoro, Bea","Finished","","","",2025,"Literary",3.5,"Print",400,"","","","",1955],
      ["Foxtrot","Lind, Mo","DNF","2025-11-01","2025-11-10","","","Fantasy","","Print",500,"","","","",2010],
      ["Golf","Hale, Ann","Paused","2025-10-01","","","","Literary","","Print",250,"","","","",2011],
      ["Hotel","Okoro, Bea","Reading","2025-11-15","","","","Fantasy","","Print",350,"","","","",2012],
      ["India","Lind, Mo","Finished","2024-03-01","2024-03-09","","","Literary",4,"Print",320,"","","","",1980],
      ["India","Lind, Mo","Finished","2025-11-20","2025-11-26","","","Literary",5,"Print",320,"","","TRUE","grief",1980],
      ["Juliet","Hale, Ann","Finished","2025-10-20","2025-11-02","October","","Fantasy",4,"Print",280,"","","","",2018],
      ["Kilo","Okoro, Bea","Finished","","","November","","Literary",4,"Print",210,"","","","",2019],
      ["Lima","Lind, Mo","Finished","2025-11-01","2025-11-18","","","Fantasy",4,"Audiobook","","10:00",1.25,"","river",2021],
      ["Mike","Hale, Ann","Finished","2025-11-25","2025-11-29","","","Literary",3,"Print",250,"","","","river, grief",2022]];
    const p = await open(csv([H, ...R]));
    const t = await tiles(p);
    ok("2025: 9 books finished, 2,000 pages, about 8 hours at the listening speed, 1 DNF", show(t).includes('"v":"9","l":"books finished"') && show(t).includes('"v":"2,000"') && show(t).includes("about 8 at your listening speeds") && show(t).includes('"set aside (DNF)"'), show(t));
    ok("Kilo (Month read, no year) is the one book listed under Check your sheet", /1 book isn't in any year.*Kilo \(November, no year\)/.test(await report(p)), await report(p));
    await openDialog(p, "wrapped");
    const y = await images(p);
    ok("The year says I finished 9 books, 2,000 pages read, 8 hours listened", show(y[0].texts).includes("I finished 9 books") && y[0].texts.includes("2,000") && y[0].texts.includes("8"), show(y[0].texts));
    ok("Month by month counts Jan 2, Oct 1 (Juliet, by Month read), Nov 4, Dec 1 (Charlie), with Echo noted as having no month", /Jan 2, .*Oct 1, Nov 4, Dec 1/.test(find(y, /Month by month/).basis) && /1 book has a year but no month/.test(find(y, /Month by month/).basis), find(y, /Month by month/).basis);
    ok("the whole shelf has 9 covers in reading order, Echo (no month) last", /Bravo.*Alpha.*Juliet.*Delta.*Lima.*India.*Mike.*Charlie.*Echo/.test(find(y, /whole shelf/).texts.join(" ")), show(find(y, /whole shelf/).texts));
    await closeDialog(p);
    await go(p, "2025-nov");
    const nt = await tiles(p);
    ok("November: 4 books (Delta, the India reread, Lima, Mike), 670 pages, average 4.1, median 6 days", show(nt).includes('"v":"4","l":"books finished"') && show(nt).includes('"v":"670"') && show(nt).includes('"v":"4.1"') && show(nt).includes('"v":"6","l":"days per book (median)"'), show(nt));
    await openDialog(p, "wrapped");
    const m = await images(p);
    ok("My month in numbers: 670 pages read, 8 hours listened, 4.1 average", ["670", "8", "4.1"].every(x => find(m, /numbers/).texts.includes(x)), show(find(m, /numbers/).texts));
    await p.context().close();
  }

  // ---------------------------------------------------------------------------------------------------------------
  console.log("\nB-1: a CSV with semicolons between fields (Excel's CSV where the list separator is a semicolon)");
  {
    const p = await open("Title;Author;Status;Start date;End date;Rating;Format;Page count\nUn livre;Hale, Ann;Finished;2025-11-01;2025-11-05;3,5;Print;1.234\nDeux;Okoro, Bea;Finished;2025-11-02;2025-11-08;4,5;Print;300");
    const w = ((await p.$eval("body", b => b.innerText)).match(/Couldn't read that file[^\n]*/) || [""])[0];
    bug("B-1", "the file doesn't load, and the page says there's no Title column", /couldn't find a header row with a Title column/.test(w), w);
    const t = await tiles(p);
    bug("B-1", "its 2 books aren't counted, its decimal commas (3,5 and 4,5) aren't averaged as 4, or 1.234 pages isn't 1,234", !(show(t).includes('"v":"2","l":"books finished"') && (await tile(p, "average rating"))?.v === "4" && (await tile(p, "pages read"))?.v === "1,534"), show(t));
    await p.context().close();
  }

  console.log("\nB-2: impossible and day-first dates");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating"];
    const p = await open(csv([H,
      ["Feb Thirty","Hale, Ann","Finished","2025-02-20","2025-02-30",4],
      ["Thirteenth Month","Hale, Ann","Finished","2025-12-01","2025-13-05",4],
      ["Day First Late","Okoro, Bea","Finished","01/03/2025","13/03/2025",4],
      ["Day First Early","Okoro, Bea","Finished","01/03/2025","05/03/2025",4],
      ["Control","Lind, Mo","Finished","2025-03-01","2025-03-09",4]]));
    const rp = await report(p), pl = await placements(p);
    bug("B-2", "2025-02-30 counts in March 2025", show(pl["Feb Thirty"]) === '["2025-mar"]', show(pl));
    bug("B-2", "2025-13-05 counts in January 2026", show(pl["Thirteenth Month"]) === '["2026-jan"]', show(pl));
    bug("B-2", "13/03/2025 (13 March) counts in January 2026", show(pl["Day First Late"]) !== '["2025-mar"]', show(pl));
    bug("B-2", "05/03/2025 (5 March, in a sheet whose dates are day/month) doesn't count in March 2025", show(pl["Day First Early"]) !== '["2025-mar"]', show(pl));
    bug("B-2", "Check your sheet doesn't list the two dates that don't exist", !/2 books have dates the page can't use.*Feb Thirty \(End date “2025-02-30” isn't a real date\).*Thirteenth Month/.test(rp), rp);
    await p.context().close();
    // a sheet whose dates are all 12 or under can't say which way it writes them: month/day, and Check your sheet says so
    const q = await open(csv([H, ["Either Way","Hale, Ann","Finished","04/03/2025","05/03/2025",4], ["Same Both","Okoro, Bea","Finished","06/06/2025","06/06/2025",4]]));
    const qp = await placements(q), qr = await report(q);
    bug("B-2", "a sheet that can't tell reads 05/03/2025 other than as May 3, or doesn't say it read it that way", !(show(qp["Either Way"]) === '["2025-may"]' && /1 book has a date that could be read two ways.*Either Way \(Start date 04\/03\/2025, read as April 3, 2025; End date 05\/03\/2025, read as May 3, 2025\)/.test(qr) && !/Same Both/.test(qr)), `${show(qp)} | ${qr}`);
    await q.context().close();
    // a day/month sheet with one date that can only be month/day: that date is reported, and the rest read day/month
    const r = await open(csv([H, ["One","Hale, Ann","Finished","","13/03/2025",4], ["Two","Okoro, Bea","Finished","","20/04/2025",4], ["Odd One","Lind, Mo","Finished","","05/14/2025",4]]));
    const rr = await report(r);
    bug("B-2", "a date that doesn't fit the sheet's day/month order isn't reported", !/Odd One \(End date “05\/14\/2025” doesn't fit the day\/month dates in the rest of your sheet\)/.test(rr), rr);
    await r.context().close();
  }

  console.log("\nB-3: a decimal comma, as a sheet set to a comma-decimal locale writes it");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format","Audio length","Listening speed","Page count"];
    const p = await open(csv([H, ["Virgule","Hale, Ann","Finished","2025-11-01","2025-11-02","4,5","Audiobook","10:00","1,5x",""], ["Point","Okoro, Bea","Finished","2025-11-03","2025-11-04","4","Print","","","1,234"]]));
    const t = await tiles(p);
    bug("B-3", 'a Rating of "4,5" is read as 45, so the average is 24.5', (await tile(p, "average rating"))?.v === "24.5", show(t));
    bug("B-3", 'a Listening speed of "1,5x" is read as 15×: 10 hours of audio is about 1 hour of listening', /about 1 at your listening speeds/.test((await tile(p, "hours of audio"))?.n || ""), show(t));
    bug("B-3", "with decimal commas read, the average isn't 4.3, 10 hours at 1.5× isn't about 7, or 1,234 pages isn't 1,234", !((await tile(p, "average rating"))?.v === "4.3" && /about 7 at your listening speeds/.test((await tile(p, "hours of audio"))?.n || "") && (await tile(p, "pages read"))?.v === "1,234"), show(t));
    await p.context().close();
  }

  console.log("\nB-4: ratings outside 0.5 to 5");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating"];
    const p = await open(csv([H, ["Typo","Hale, Ann","Finished","2025-11-01","2025-11-02",45], ["Fine","Okoro, Bea","Finished","2025-11-03","2025-11-04",4], ["Zero","Lind, Mo","Finished","2025-11-05","2025-11-06",0]]));
    bug("B-4", "a Rating of 45 and one of 0 are averaged as they are (16.3)", (await tile(p, "average rating"))?.v === "16.3", show(await tiles(p)));
    bug("B-4", "Check your sheet doesn't list them", !/2 books have a Rating the page can.t use.*Typo \(“45”\).*Zero \(“0”\)/.test(await report(p)), await report(p));
    await go(p, "2025-nov");
    await openDialog(p, "wrapped");
    const im = await images(p);
    bug("B-4", "The shelf image says “3 books · 16.3/5 average”", im[0].texts.includes("3 books · 16.3/5 average"), show(im[0].texts.slice(0, 3)));
    await p.context().close();
  }

  console.log("\nB-5: an End date of just a year and month, or a year");
  {
    const H = ["Title","Author","Status","End date","Rating"];
    const rows = [["Month Only","Hale, Ann","Finished","2025-03",4], ["Year Only","Okoro, Bea","Finished","2025",4], ["Control","Lind, Mo","Finished","2025-03-09",4]];
    for (const tz of ["UTC", "America/New_York", "Asia/Tokyo"]) {
      const p = await open(csv([H, ...rows]), tz);
      const pl = await placements(p);
      await go(p, "2025-year");
      const fin = (await tile(p, "books finished"))?.v;
      bug("B-5", `in ${tz}: 2025-03 doesn't count in March 2025, or 2025 isn't counted in 2025 (with no month)`, !(show(pl["Month Only"]) === '["2025-mar"]' && !pl["Year Only"] && fin === "3"), `${show(pl)}, ${fin} finished`);
      await p.context().close();
    }
  }

  console.log("\nB-6: publication years before 1000");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format","Page count","Publication year","Original language"];
    const p = await open(csv([H,
      ["The Odyssey","Homer","Finished","2025-11-01","2025-11-12",5,"Print",560,-700,"Ancient Greek"],
      ["Confessions","Augustine","Finished","2025-11-02","2025-11-14",4,"Print",340,397,"Latin"],
      ["Pride and Prejudice","Austen, Jane","Finished","2025-11-03","2025-11-15",4,"Print",432,1813,"English"],
      ["Mrs Dalloway","Woolf, Virginia","Finished","2025-11-04","2025-11-16",4,"Print",194,1925,"English"],
      ["Beloved","Morrison, Toni","Finished","2025-11-05","2025-11-18",5,"Print",324,1987,"English"]]));
    const yearPage = await mainText(p);
    bug("B-6", "the year page's Highs, lows, and outliers doesn't call The Odyssey the oldest, published 700 BCE", !/Oldest\nThe Odyssey\npublished 700 BCE/i.test(yearPage), (yearPage.match(/Oldest[^\n]*\n[^\n]*\n[^\n]*/i) || [""])[0]);
    await go(p, "2025-nov");
    await openDialog(p, "wrapped");
    await allOn(p);
    const im = await images(p);
    const so = find(im, /Standouts/), pr = find(im, /profile/);
    bug("B-6", "Standouts calls Pride and Prejudice (1813) the OLDEST BOOK", so && /OLDEST BOOK,Pride and,Prejudice/.test(so.texts.join()), show(so?.texts));
    bug("B-6", "Standouts doesn't name The Odyssey as the oldest, published 700 BCE", !(so && /The Odyssey/.test(so.texts.join()) && so.texts.some(t => /oldest.*published 700 BCE/i.test(t))), show(so?.texts));
    bug("B-6", "its notes don't count all 5 books as having a publication year", !(so && /among 5 books that have one/.test(so.basis)), so?.basis);
    bug("B-6", "My reading profile leaves books out of When they were published", !(pr && !pr.texts.some(t => /with no publication year/.test(t)) && pr.texts.includes("Before 1900")), show(pr?.texts));
    await p.context().close();
  }

  console.log("\nB-7: statuses the page doesn't know");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format"];
    const p = await open(csv([H,
      ["Listening Now","Hale, Ann","Listening","2025-11-10","","","Audiobook"],
      ["Gave Up","Okoro, Bea","Unfinished","2025-10-01","2025-10-20","","Print"],
      ["Not Done","Okoro, Bea","Not finished","2025-10-01","2025-10-21","","Print"],
      ["Still Going","Roe, Sam","Currently reading","2025-11-12","","","Print"],
      ["Read Plainly","Kim, Jae","read","2025-10-02","2025-10-11",4,"Print"],
      ["Control","Lind, Mo","Finished","2025-10-01","2025-10-09",4,"Print"]]));
    const pl = await placements(p);
    bug("B-7", "“Unfinished” and “Not finished” count as finished books in October", !!pl["Gave Up"] || !!pl["Not Done"], show(pl));
    bug("B-7", "“read” and “Finished” aren't both counted in October", !(show(pl["Read Plainly"]) === '["2025-oct"]' && show(pl["Control"]) === '["2025-oct"]'), show(pl));
    await go(p, "2025-year");
    const mt = await mainText(p), rp = await report(p);
    bug("B-7", "“Currently reading” isn't under Currently reading, or “Listening” is", !(/Currently reading/.test(mt) && /Still Going/.test(mt) && !/Listening Now/.test(mt)), (mt.match(/Currently reading[^\n]*\n[^\n]*/) || [""])[0]);
    bug("B-7", "Check your sheet doesn't list the three statuses it doesn't know", !/3 books have a Status the page doesn't know.*Listening Now \(“Listening”\).*Gave Up \(“Unfinished”\).*Not Done \(“Not finished”\)/.test(rp), rp);
    await p.context().close();
  }

  console.log("\nB-8: an End date before the Start date");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format","Page count"];
    const p = await open(csv([H,
      ["Typo Year","Hale, Ann","Finished","2025-12-28","2025-01-04",4,"Print",300],
      ["Normal A","Okoro, Bea","Finished","2025-01-01","2025-01-21",4,"Print",300],
      ["Normal B","Lind, Mo","Finished","2025-01-02","2025-01-30",3,"Print",300]]));
    bug("B-8", "it counts as a one-day read: “fastest 1”", /^fastest 1,/.test((await tile(p, "days per book (median)"))?.n || ""), show(await tile(p, "days per book (median)")));
    bug("B-8", "the year page's Highs, lows, and outliers calls it the Quickest read, 1 day", /Quickest read\nTypo Year\n1 day/i.test(await mainText(p)), ((await mainText(p)).match(/Quickest read[^\n]*\n[^\n]*\n[^\n]*/i) || [""])[0]);
    bug("B-8", "Check your sheet doesn't list it, with where it counts", !/1 book has an End date before its Start date.*Typo Year \(Start date 2025-12-28, End date 2025-01-04: counts in January 2025\)/.test(await report(p)), await report(p));
    await p.context().close();
  }

  console.log("\nB-9: a Month read the page can't read");
  {
    const H = ["Title","Author","Status","Start date","End date","Month read","Year read","Rating"];
    const p = await open(csv([H,
      ["Numeric Month","Hale, Ann","Finished","2025-10-20","2025-11-02","10","",4],
      ["Numeric No End","Okoro, Bea","Finished","","","11","2025",4],
      ["French Month","Roe, Sam","Finished","2025-06-01","2025-06-20","Juin","",4],
      ["Control","Lind, Mo","Finished","2025-11-01","2025-11-09","","",4]]));
    const pl = await placements(p);
    bug("B-9", "Month read 10 with an End date of November 2 counts in November", show(pl["Numeric Month"]) === '["2025-nov"]', show(pl));
    bug("B-9", "Month read 11 with Year read 2025 is in no month", !pl["Numeric No End"], show(pl));
    await go(p, "2025-year");
    bug("B-9", "a Month read it can't read (“Juin”) isn't listed under Check your sheet", !/1 book has a Month read the page can't read.*French Month \(“Juin”\)/.test(await report(p)), await report(p));
    await p.context().close();
  }

  console.log("\nB-10: Gut vs. rubric when two books are equally far above their matrix averages");
  {
    const H = ["Title","Author","Status","Start date","End date","Character","Style","Concept","Structure","Afterlife","Matrix Average","Rating"];
    const p = await open(csv([H,
      ["Zebra Road","Hale, Ann","Finished","2025-11-01","2025-11-05",4,4,4,4,4,4,5],
      ["Apple Lane","Okoro, Bea","Finished","2025-11-06","2025-11-09",3,3,3,3,3,3,4],
      ["Middle Way","Lind, Mo","Finished","2025-11-10","2025-11-12",4,4,4,4,4,4,4],
      ["Fourth","Roe, Sam","Finished","2025-11-13","2025-11-15",3,4,3,4,3,3.4,3.5],
      ["Fifth","Kim, Jae","Finished","2025-11-16","2025-11-18",5,5,5,5,5,5,5]]));
    await openDialog(p, "wrapped");
    // since 1.18.0 a year's furthest books are on their own image, When gut and rubric disagree, tied books side by
    // side, each with both scores
    const gs = (await images(p)).filter(x => /gut/i.test(x.pos)),
      g = gs.find(x => x.texts.includes("Zebra Road")) || gs[0];
    bug("B-10", "the image features Zebra Road (5 vs. 4) without naming Apple Lane (4 vs. 3), which ties", !(g && g.texts.includes("Zebra Road") && g.texts.includes("Apple Lane") && g.texts.includes("Rating 5.0 · Rubric 4.0") && g.texts.includes("Rating 4.0 · Rubric 3.0")), show(g?.texts));
    await p.context().close();
  }

  console.log("\nB-11: genre lists cut at a tie");
  {
    const H = ["Title","Author","Status","Start date","End date","Genre","Rating"];
    const g = ["Literary","Literary","Literary","Fantasy","Fantasy","Mystery","Romance"];
    const p = await open(csv([H, ...g.map((x, i) => [`Book ${i + 1}`, "Hale, Ann", "Finished", `2025-0${i + 1}-01`, `2025-0${i + 1}-09`, x, 4])]));
    await openDialog(p, "wrapped");
    // since 1.22.0 Genres and tags is optional, off until chosen
    await p.$$eval("#w-list li", ls => [...ls].find(l => /Genres and tags/.test(l.textContent)).querySelector("input").click()); await shareReady(p);
    const im = find(await images(p), /Genres/);
    bug("B-11", "the year's Genres image cuts Romance, tied with Mystery, and its notes don't say so", !(im && /The top 3 of 4 genres; 1 more genre with 1 book isn't shown\. Ties are in alphabetical order\./.test(im.basis)), im?.basis);
    bug("B-11", "and its notes don't say that ties go alphabetically", im && !/Ties/.test(im.basis), im?.basis);
    await p.context().close();
    const gs = ["Literary","Literary","Literary","Fantasy","Mystery","Romance","Horror","Memoir","Poetry","Science Fiction","Western","Thriller"];
    const q = await open(csv([[...H, "Format", "Page count"], ...gs.map((x, i) => [`G${i + 1}`, "Hale, Ann", "Finished", "2025-11-01", `2025-11-${10 + i}`, x, 4, "Print", 200])]));
    await go(q, "2025-nov");
    await openDialog(q, "wrapped");
    const n = find(await images(q), /numbers/);
    const at = n.texts.findIndex(t => /^GENRES/.test(t));
    bug("B-11", "My month in numbers cuts one-book genres alphabetically, and its notes don't say ties are alphabetical", !/As many as fit are shown, and ties are in alphabetical order\./.test(n.basis), n.basis);
    bug("B-11", "and its notes say only “As many as fit are shown.”", /As many as fit are shown\./.test(n.basis) && !/Ties|alphabetical/.test(n.basis.match(/Genres:[^]*?shown\./)?.[0] || ""), n.basis);
    await q.context().close();
  }

  console.log("\nB-12: the one image's thread when two tags tie");
  {
    const H = ["Title","Author","Status","Start date","End date","Tags","Rating"];
    const p = await open(csv([H, ["One","Hale, Ann","Finished","2025-11-01","2025-11-03","Zebras, Apples",4], ["Two","Okoro, Bea","Finished","2025-11-04","2025-11-06","Zebras, Apples",4], ["Three","Lind, Mo","Finished","2025-11-07","2025-11-09","Moons",4]]));
    await go(p, "2025-nov");
    await openDialog(p, "single");
    const t = await redraw(p);
    bug("B-12", "it doesn't name both tied tags, as written: “Threads of the month: Apples and Zebras”", !t.some(x => x === "Threads of the month: Apples and Zebras"), show(t.filter(x => /Thread/.test(x))));
    await p.context().close();
  }

  console.log("\nB-13: ties on the page's tiles and in Highs, lows, and outliers");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format","Page count"];
    const p = await open(csv([H,
      ["Jan Book","Hale, Ann","Finished","2025-01-01","2025-01-02",3,"Print",500],
      ["Nov Book","Okoro, Bea","Finished","2025-11-01","2025-11-02",3,"Print",500],
      ["Third","Lind, Mo","Finished","2025-06-01","2025-06-12",3,"Print",200]]));
    const b = await tile(p, "busiest month");
    bug("B-13", "with January, June, and November at one book each, a busiest month tile is shown", !!b, show(b));
    const mt = await mainText(p);
    bug("B-13", "Lowest rated names one of three books rated 3, or Longest in print doesn't say its two 500-page books tie", !(!/Lowest rated/i.test(mt.match(/Highs, lows[\s\S]{0,400}/)?.[0] || "") && /Longest in print\n[^\n]+\n500 pages · tied with (Jan|Nov) Book/i.test(mt)), (mt.match(/Highs, lows[\s\S]{0,300}/) || [""])[0].replace(/\n/g, " | "));
    await p.context().close();
  }

  console.log("\nB-14 (closed, no change): the page's Who you read percentages");
  {
    const H = ["Title","Author","Status","Start date","End date","Bipoc author?","New-to-me author?"];
    const p = await open(csv([H, ["One","Hale, Ann","Finished","2025-11-01","2025-11-03","TRUE","FALSE"], ["Two","Okoro, Bea","Finished","2025-11-04","2025-11-06","FALSE","FALSE"], ["Three","Lind, Mo","Finished","2025-11-07","2025-11-09","","FALSE"], ["Four","Roe, Sam","Finished","2025-11-10","2025-11-12","","FALSE"]]));
    const mt = await mainText(p);
    // B-14 closed with no change (ND, December 2): on the page, Bipoc author? is a yes-or-no box, so a percentage stands
    ok("B-14: Who you read shows Books by BIPOC authors as “1 of 4 · 25%”, a yes-or-no box", /Books by BIPOC authors\n1 of 4 · 25%/.test(mt), (mt.match(/Books by BIPOC authors\n[^\n]*/) || [""])[0]);
    ok("B-14: and Books by new-to-you authors as “0 of 4 · 0%” when every box is unticked", /Books by new-to-you authors\n0 of 4 · 0%/.test(mt), (mt.match(/Books by new-to-you authors\n[^\n]*/) || [""])[0]);
    await p.context().close();
  }

  console.log("\nB-15: Month read January with an End date of December 31");
  {
    const H = ["Title","Author","Status","Start date","End date","Month read","Rating"];
    const p = await open(csv([H, ["New Year Read","Hale, Ann","Finished","2025-12-20","2025-12-31","January",4], ["Control","Lind, Mo","Finished","2025-11-01","2025-11-09","",4]]));
    const rp = await report(p), pl = await placements(p);
    bug("B-15", "Month read wins, but Check your sheet doesn't say it counts in January 2025", !(show(pl["New Year Read"]) === '["2025-jan"]' && /New Year Read \(January, End date 2025-12-31: counts in January 2025\)/.test(rp)), `${show(pl)} | ${rp}`);
    await p.context().close();
  }

  // ---------------------------------------------------------------------------------------------------------------
  console.log("\nBaseline and B-16: personal filters");
  {
    const H = ["Title","Author","Status","Start date","End date","Genre","Rating","Format","Page count","Tags","Source","How I found it","Recommended by","Publication year","Author gender","Original language"];
    const R = [];
    for (let i = 0; i < 8; i++) R.push([`Book ${i + 1}`, ["Hale, Ann","Okoro, Bea","Lind, Mo"][i % 3], "Finished", `2025-11-0${i + 1}`, `2025-11-1${i + 1}`, ["Literary","Fantasy"][i % 2], [5,4.5,4,3.5][i % 4], "Print", 200 + i * 10, "river, grief", "Ruth's shelf", "Ruth's newsletter", "Aunt Ruth", 1990 + i * 5, ["Female","Male"][i % 2], ["English","Japanese"][i % 2]]);
    R.push(["Other Book","Kim, Jae","Finished","2025-11-02","2025-11-20","Literary",4,"Print",300,"river","Library","Podcast","","2001","Male","English"]);
    for (const [kind, value] of [["rec", "Aunt Ruth"], ["found", "Ruth's newsletter"], ["source", "Ruth's shelf"]]) {
      const p = await open(csv([H, ...R]));
      await p.evaluate(() => { window.__shared = []; navigator.canShare = () => true; navigator.share = async d => window.__shared.push([d.title, ...(d.files || []).map(f => f.name)]); });
      const downloads = [], leaks = [];
      p.on("download", d => downloads.push(d.suggestedFilename()));
      const look = (where, s) => /ruth/i.test(String(s)) && leaks.push(`${where}: ${s}`);
      let selected = 0;
      for (const view of ["2025-year", "2025-nov"]) {
        await go(p, view);
        await p.evaluate(([k, v]) => window.__wrapup.setFilter(k, v), [kind, value]);
        await p.waitForTimeout(300);
        look("page title", await p.title());
        await openDialog(p, "wrapped");
        await allOn(p);
        if (view === "2025-nov") { await p.fill("#w-note-in", "A month of rivers"); await p.waitForTimeout(500); await shareReady(p); }
        for (const im of await images(p)) {
          im.texts.forEach(t => look(im.pos, t));
          look(`status, ${im.pos}`, im.status);
          if (im.texts.some(t => /SELECTED BOOKS/.test(t))) selected++;
          if (kind === "rec" && /Aunt Ruth/.test(im.basis)) look.basis = im.basis.match(/Only the books[^:]*:/)?.[0];
        }
        await p.click("#share-dl"); await p.waitForTimeout(400);
        await p.click("#share-zip"); await p.waitForTimeout(6000);
        look("status after ZIP", await p.$eval("#share-status", e => e.textContent));
        await p.evaluate(() => (document.querySelector("#share-native").hidden = false));
        await p.click("#share-native"); await p.waitForTimeout(6000); await p.click("#share-native"); await p.waitForTimeout(500);
        await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
        for (const stats of [true, false]) {
          await p.evaluate(s => { const c = document.querySelector("#s-stats"); if (c.checked !== s) c.click(); }, stats);
          (await redraw(p)).forEach(t => look("one image", t));
          look("one image status", await p.$eval("#share-status", e => e.textContent));
        }
        await p.click("#share-dl"); await p.waitForTimeout(400);
        await p.click("#share-native"); await p.waitForTimeout(500);
        await closeDialog(p);
        await p.evaluate(() => [...document.querySelectorAll(".filterbar button")].find(b => b.textContent === "Clear filter")?.click());
        await p.waitForTimeout(300);
      }
      (await p.evaluate(() => window.__shared)).flat().forEach(s => look("shared", s));
      downloads.forEach(d => look("download", d));
      ok(`filtered by ${kind}: every set image says “Selected books” (${selected}), and the name is on no image, file name (${downloads.length}), share, or status line`, selected >= 6 && downloads.length === 6 && !leaks.length, show(leaks));
      if (kind === "rec") bug("B-16", "the dialog's notes name it anyway: “Only the books the page's filter shows (recommended by Aunt Ruth)”", !!look.basis, look.basis);
      await p.context().close();
    }
  }

  console.log("\nBaseline: personal details on a book card");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Source","How I found it","Recommended by"];
    const p = await open(csv([H, ["Ruth's Pick","Hale, Ann","Finished","2025-11-01","2025-11-05",4,"Ruth's shelf","Ruth's newsletter","Aunt Ruth"]]));
    const card = async () => {
      await p.evaluate(() => document.querySelector("#cardm:not([hidden]) [data-close]")?.click());
      await p.evaluate(() => document.querySelector("#bookm:not([hidden]) [data-close]")?.click());
      await p.waitForTimeout(200);
      await p.click(".finder-in"); await p.fill(".finder-in", ""); await p.keyboard.type("Ruth"); await p.waitForTimeout(300); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
      await p.evaluate(() => (window.__texts = []));
      await p.click("#bookm-card"); await p.waitForTimeout(1500);
    };
    const personal = async () => (await texts(p)).filter(t => /ruth/i.test(t) && !/Ruth's Pick/.test(t));
    await card();
    const first = [await p.$$eval("#c-personal input", is => is.map(i => i.checked)), await personal()];
    await p.$$eval("#c-personal input", is => is.forEach(i => i.click())); await p.waitForTimeout(1500);
    const on = await personal();
    await card();
    const again = await p.$$eval("#c-personal input", is => is.map(i => i.checked));
    ok("all three start off and aren't drawn; ticked, they're drawn; reopened, they're off again and not saved", show(first) === show([[false, false, false], []]) && on.length > 0 && show(again) === show([false, false, false]) && !/rec|found|source/.test(await p.evaluate(() => localStorage.getItem("wrapup:card-prefs") || "")), show({ first, on, again }));
    await p.context().close();
  }

  console.log("\nBaseline and B-17: manga left out of a set");
  {
    const H = ["Title","Author","Status","Start date","End date","Genre","Rating","Format","Page count","Form","Series","Series #","Tags","Publication year","Original language","Record ID"];
    const R = [
      ["Prose One","Hale, Ann","Finished","2025-11-01","2025-11-04","Literary",4,"Print",300,"Prose","","","river","1999","English","p1"],
      ["Prose Two","Okoro, Bea","Finished","2025-11-02","2025-11-06","Fantasy",3.5,"Print",310,"Prose","","","river","2005","English","p2"],
      ["Prose Three","Lind, Mo","Finished","2025-11-03","2025-11-08","Literary",4,"Ebook",280,"Prose","","","grief","2010","French","p3"],
      ["Prose Four","Roe, Sam","Finished","2025-11-04","2025-11-10","Fantasy",3,"Print",250,"Prose","","","grief","2015","English","p4"],
      ["Prose Five","Kim, Jae","Finished","2025-11-05","2025-11-12","Literary",4,"Print",260,"Prose","","","river","2020","English","p5"],
      ["Moon Courier 3","Sato, Ren","Finished","2025-11-13","2025-11-14","Fantasy",5,"Print",900,"Manga","Moon Courier",3,"space","1950","Japanese","m3"],
      ["Moon Courier 4","Sato, Ren","Finished","2025-11-15","2025-11-16","Fantasy",5,"Print",200,"Manga","Moon Courier",4,"space","1951","Japanese","m4"],
      ["Moon Courier 5","Sato, Ren","Finished","2025-11-17","2025-11-18","Fantasy",5,"Print",200,"Manga","Moon Courier",5,"space","1952","Japanese","m5"]];
    const p = await open(csv([H, ...R]));
    await p.evaluate(() => localStorage.setItem("wrapup:featured:2025", JSON.stringify(["id:m3", "id:p1"])));
    for (const view of ["2025-year", "2025-nov"]) {
      await go(p, view);
      await openDialog(p, "wrapped");
      await allOn(p);
      if (view === "2025-nov") {
        await p.evaluate(() => { const s = document.querySelector('#w-copts [data-card="msuper"] select'); s.value = "id:m4"; s.dispatchEvent(new Event("change", { bubbles: true })); });
        await shareReady(p);
      }
      await p.click("#s-comics"); await shareReady(p);
      const im = await images(p);
      const hits = im.flatMap(x => x.texts.filter(t => /Moon Courier|space|Japanese|1950/.test(t)));
      ok(`${view}: with “Include 3 manga” unticked, no image shows them, their tag, language, or year (${im.length} images, a manga picked)`, im.length >= 4 && !hits.length, show(hits));
      if (view === "2025-year") {
        bug("B-17", "The year says “I finished 5 books”, with nothing on the image or in its notes about the 3 manga", im[0].texts.includes("I finished 5 books") && !im.some(x => /manga/i.test(x.basis)), show(im[0].texts.slice(0, 3)));
        bug("B-17", "the notes of some image don't say the 3 manga are left out", !im.every(x => /3 manga are left out of every image in the set, because Include 3 manga is unticked\./.test(x.basis)), im.map(x => x.basis.match(/[^.]*manga[^.]*\./)?.[0]).join(" | "));
      }
      await closeDialog(p);
    }
    await p.context().close();
  }

  console.log("\nBaseline: a sheet with only Title, Author, and End date");
  {
    const H = ["Title","Author","End date"];
    const R = [];
    for (let i = 0; i < 7; i++) R.push([`Bare ${i + 1}`, ["Hale, Ann","Okoro, Bea"][i % 2], `2025-11-${10 + i}`]);
    for (let m = 1; m <= 6; m++) R.push([`Spring ${m}`, "Lind, Mo", `2025-0${m}-15`]);
    const p = await open(csv([H, ...R]));
    const bad = s => /\bNaN\b|undefined|null|Infinity|\b0 (books?|hours|pages|minutes)\b/.test(s);
    let all = [];
    for (const view of ["2025-year", "2025-nov"]) {
      await go(p, view);
      all.push(...(await mainText(p)).split("\n").filter(bad));
      await openDialog(p, "wrapped");
      await allOn(p);
      for (const im of await images(p)) all.push(...im.texts.filter(bad));
      await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
      all.push(...(await redraw(p)).filter(bad));
      await closeDialog(p);
    }
    ok("no image or page text says NaN, undefined, null, or 0 books, hours, pages, or minutes", !all.length, show(all));
    await p.context().close();
  }

  console.log("\nB-18 and B-20: notes and wording for books without a Page count or Audio length");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format","Page count","Audio length","Listening speed"];
    const p = await open(csv([H,
      ["P1","Hale, Ann","Finished","2025-11-01","2025-11-04",4,"Print",300,"",""],
      ["P2","Okoro, Bea","Finished","2025-11-02","2025-11-05",4,"Print",250,"",""],
      ["P3 no pages","Lind, Mo","Finished","2025-11-03","2025-11-06",4,"Print","","",""],
      ["A1","Roe, Sam","Finished","2025-11-04","2025-11-07",4,"Audiobook","","0:20","1.5"],
      ["A2 no length","Kim, Jae","Finished","2025-11-05","2025-11-08",3,"Audiobook","","",""]]));
    await go(p, "2025-nov");
    const au = (await tiles(p)).find(t => / of audio$/.test(t.l));
    bug("B-20", "the page's audio tile doesn't say “20 minutes of audio” for 20 minutes", !(au && au.v === "20" && au.l === "minutes of audio"), show(au));
    await openDialog(p, "wrapped");
    const n = find(await images(p), /numbers/);
    bug("B-18", "the pages note doesn't say 1 of 3 print books has no Page count", !/Page count added up for 2 of 3 print or ebook books; 1 has no Page count\./.test(n.basis), n.basis.match(/Pages:[^.]*\./)?.[0]);
    bug("B-18", "the listening note doesn't say a second audiobook has no Audio length", !/added up for 1 audiobook; 1 more audiobook has no Audio length\./.test(n.basis), n.basis.match(/listened:[^.]*\./)?.[0]);
    bug("B-20", "the listening note doesn't say “1 of them has a speed other than 1×”", !/1 of them has a speed other than 1×/.test(n.basis), n.basis.match(/\d of them ha[sv]e?[^.]*/)?.[0]);
    await p.$eval("input[name=smode][value=single]", i => i.click()); await shareReady(p);
    const one = (await redraw(p)).find(t => /books/.test(t));
    bug("B-20", "the one image's figures don't say “20 minutes of audio”", !/20 minutes of audio/.test(one || ""), one);
    await p.context().close();
  }

  console.log("\nB-19: The year's note on how a book's year is decided");
  {
    const H = ["Title","Author","Status","Start date","End date","Month read","Rating"];
    const p = await open(csv([H, ["Charlie","Lind, Mo","Finished","2025-12-20","2026-01-03","December",5], ["Control","Hale, Ann","Finished","2025-11-01","2025-11-09","",4]]));
    await openDialog(p, "wrapped");
    const im = await images(p);
    bug("B-19", "Charlie (End date January 3, 2026) is in 2025's set, but the note doesn't give the December rule", !(find(im, /whole shelf/).texts.includes("Charlie") && /A book with Month read December and an End date in January counts in December's year\./.test(im[0].basis)), im[0].basis);
    await p.context().close();
  }

  console.log("\nBaseline: My reading profile with Author gender and BIPOC authors switched on");
  {
    const H = ["Title","Author","Status","Start date","End date","Rating","Format","Author gender","Bipoc author?","Publication year"];
    const p = await open(csv([H, ...[0,1,2,3,4,5].map(i => [`Prof ${i + 1}`, "Hale, Ann", "Finished", "2025-11-01", `2025-11-1${i}`, 4, ["Print","Ebook","Audiobook"][i % 3], ["Female","Male","",""][i % 4], i === 0 ? "TRUE" : "FALSE", 1950 + i * 15])]));
    await go(p, "2025-nov");
    await openDialog(p, "wrapped");
    await allOn(p);
    let pr = find(await images(p), /profile/);
    const before = pr ? pr.texts.filter(t => /BIPOC|AUTHORS|Female|Male/.test(t)) : null;
    for (const k of ["gender", "bipoc"]) { await p.$eval(`#w-copts [data-card="mprofile"] input[data-opt="${k}"]`, i => i.click()); await shareReady(p); }
    pr = find(await images(p), /profile/);
    ok("off until switched on; then “1 of 6 books marked as by BIPOC authors”, no percentage, blanks as Not recorded", (before === null || show(before) === "[]") && pr.texts.includes("1 of 6 books marked as by BIPOC authors") && pr.texts.includes("Not recorded") && !pr.texts.some(t => /%/.test(t)), show(pr?.texts));
    await p.context().close();
  }

};
