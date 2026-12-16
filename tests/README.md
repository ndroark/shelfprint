# Tests

Checks for people changing `shelfprint.html`. You don't need any of this to use Shelfprint.

The page is one file with no build step, and these checks keep it that way. They open the page in a headless browser, use it the way a reader would, and look at what comes out. Outside services (cover lookup, the web font) are blocked or replaced with stand-ins, so nothing is sent anywhere, and all the books are invented.

## Setting up

You need [Node.js](https://nodejs.org) 18 or later.

```
cd tests
npm install
npx playwright install chromium
```

## The three scripts

**`node features.js`** checks single features, each written as what a reader should see: for example, "a month with only manga among them says 'manga'." It prints `ok` or `FAIL` for each. Add a check here when you add a feature.

**`node compare.js [git-ref]`** checks that you didn't change anything you didn't mean to. It takes the page as it is on `main` (or another branch, tag, or commit), runs both versions through the same long session, and lists what differs: page snapshots at desktop and phone sizes, every kind of generated image compared pixel for pixel, downloads, clipboard text, and browser storage. The version number is masked, so a version bump alone shows no differences.

- A change that isn't supposed to alter behaviour should report **0 differ**.
- A change that is supposed to alter the page will report differences. Open the files it names under `tests/out/old` and `tests/out/new` and check that they differ in the way you meant, and in no other.
- To include a real reading log in the comparison, set `SHELFPRINT_OWN_CSV` to the path of a Reading Log export. The log stays on your computer.

**`node format.js`** formats the page's script and stylesheet with Prettier, and leaves the HTML markup and the `SETTINGS` block alone. Run it before you commit.

## The review's findings

**`node findings.js`** checks each finding from the stage 4 review (Passes A to D), labeled with its ID, along with what those passes found working. The checks are in `findings/`, one file per pass.

At the top of `findings.js`, `KNOWN` lists the findings that aren't fixed yet. Their checks should still show the problem, and print `known` without failing the run. A pull request that fixes a finding takes its ID off the list. After that, the run fails if the problem comes back. While an ID is still on the list, the run also fails if one of its checks stops showing the problem. Either the finding is fixed and comes off the list, or the check needs updating.

It takes longer than `features.js`, and runs in Chromium only.

## The guide page

**`node guide.js`** rebuilds `guide/index.html`, the guide at shelfprint.org/guide, from `README.md`. Run it whenever the README changes, and commit both files. **`node guide.js --check`** changes nothing and fails if the two are out of step.

## The map

**`node map.js`** rewrites `MAP.md`, a map of `shelfprint.html` with line numbers: the file's parts, the stylesheet's sections, the dialogs in the markup, and each section of the script with what's declared in it. Find what you need there, then read only those lines of the page. Run it whenever the page changes (after `format.js`), and commit both files. **`node map.js --check`** changes nothing and fails if the map is out of step with the page.

Everything in the map comes from the page: the section headers between rows of `=` and `-` signs, the declarations, and the comment just above each one. To improve an entry, improve the comment in the page.

## Other browsers

`features.js` can run in WebKit (the engine behind Safari) or Firefox instead of Chromium:

```
npx playwright install webkit firefox
SHELFPRINT_BROWSER=webkit node features.js
SHELFPRINT_BROWSER=firefox node features.js
```

On Windows, in PowerShell, set the browser first with `$env:SHELFPRINT_BROWSER="webkit"`. `compare.js` stays in Chromium: it compares two versions of the page in the same browser, so one browser is enough.

## On GitHub

`.github/workflows/tests.yml` runs these for every pull request and every change to `main`: the guide check, the map check, the formatting check, `findings.js`, and `features.js` in Chromium, WebKit, and Firefox. Until the checks have passed in WebKit and Firefox, a failure there is shown on the pull request without blocking it. For a pull request it also runs `compare.js` against the branch it would merge into. It lists the differences in the run's summary and attaches the old and new files, but it doesn't fail the run, because a change that's meant to alter the page will differ.

## What these don't cover

Safari on an iPhone isn't the same as WebKit on Linux, and nothing here shares from a real phone. Those need checking by hand.
