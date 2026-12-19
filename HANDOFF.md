# Page Quest: handoff

What the next person (or Claude session) needs to keep Page Quest running. The README describes the app; this
describes how it is kept. Updated 19 Dec 2026.

## The basics

- **Live:** https://bradludington-ui.github.io/page-quest/ (GitHub Pages from `main`). A push to `main` is live in a
  minute or two. The iPads pick it up the next time the app opens on Wi-Fi.
- **Who it is for:** three readers on their own iPads, one in 5th grade and two in 3rd grade, in different
  classes. The app has three reader profiles, and each iPad keeps its own progress.
- **Who decides:** Brad. He asks in plain words, often from a phone. Build what he asks, push to `main` when he says to
  ("Merge"), and say what changed in plain sentences.

## Rules that do not bend

1. **The repository is public.** Never commit a child's name, score, reading level, test result or anything from
   their iPad. Teacher names and school dates from the newsletters are already in `SCHOOL` and are fine.
2. **Brad's email address is private.** Keep it out of commits, files and messages to any outside service.
3. **No model names in commits.** Commit messages say what changed, in plain words, with the session's trailer lines.
4. **Nothing leaves the iPad.** No accounts, no server, no analytics. Progress lives in `localStorage`.
5. **Originals only.** Stories, questions and games are written fresh, never copied from a book, game or site.

## How the files fit

| File | What it holds |
|---|---|
| `index.html` | The whole app (about 8,900 lines): stories, questions, screens, the shop, the school calendar, spelling |
| `sw.js` | The offline copy: `CACHE = 'page-quest-v94'` and the list of files saved on install. **Raise `CACHE` on every release** or iPads keep the old copy |
| `cheer.js` | Celebrations, played by `Cheer.play(kind)`: soccer (`goal`, `header`, `bicycle`, `freekick`, `slide`, `team`), `trophy`, basketball `swish`, baseball `homerun` and `gymnast`. `soccer` picks a scoring scene and `sport` picks a sport (soccer, basketball, baseball, gymnastics), never the same one twice running. Draws a Santa hat on avatars when `window.Cheer.xmas` is set, but not over a batting helmet or catcher's mask |
| `math/*.js` | Math question banks, loaded on demand (see **Math questions**): `g3` (four skills; the rest moved to the later files), `g3geo`, `g3x`, `g3y`, `g3frac`, `g3xmas`; `g5x`, `g5y`, `g5xmas`. `g5.js` is an empty file kept for one release, because a page from before it may still ask for it: delete it, and its line in `tools/check.mjs` (`KEPT_FOR_OLD_PAGES`), at the next release |
| `games/*.js` | Brain Break games, one file each, loaded when opened. Each registers `window.BreakGames[id] = {start(el, api)}`; `api.store.set()` answers `false` when the iPad is full, and the game says so instead of stopping |
| `lib/jsQR.js` | QR code reading for the phone's scanner, loaded when a scan opens and before the camera is asked for |
| `fonts/` | Lexend and Baloo 2, served by the app itself (`OFL.txt` is their licence) |
| `tools/check.mjs` | The release checks: run `node tools/check.mjs` before every commit (see **Releasing**) |

**Caching:** files loaded with `?v=` are served cache-first, so a changed file needs a new number or an iPad that saved
the old one never sees it. The numbers now: math `MATH_V = 10`, games `?v=4`, `cheer.js?v=5`, fonts and `jsQR` `?v=1`.
Each is written twice, in `index.html` and in `sw.js`, and both must match: a different number is a different address,
and the copy saved on install would never be read. The page itself is network-first, falling back to the saved copy
after 3 seconds. Changing anything means raising `CACHE` in `sw.js`. `tools/check.mjs` fails when a number is out of
step, a changed file kept its old number, or `CACHE` was not raised.

**Saved data:** `localStorage` key `pagequest.v1`. Never rename it or drop a field a reader already has: that would
erase a child's coins, treasures and history.
- Saved data that cannot be read is put aside under `pagequest.v1.damaged` (the first copy only) and the app starts fresh.
- Two copies of the app open at once (two Safari tabs) never write over each other: a save that finds newer progress
  from the other copy reopens the page with it.
- A reader deleted in Grown-ups, or replaced by a progress code, is kept under **Removed readers** (`S.removed`) with
  Put back; only "Remove for good" deletes one.
- A checkpoint left part way is kept on the reader (`cpRun`) and continues where it stopped.

## The pieces most often changed

- **`SCHOOL`** (search `const SCHOOL`): one entry per grade (`3`, `5`). Each has `from` (whose newsletter, which week),
  `learn` (what the class is studying), and `events`, a list of `{d:'YYYY-MM-DD', ic, t, about, prep, ...}`.
  - `spell:'<list>'` links a spelling test to a list.
  - `math:[...]` links a math test to question kinds.
  - `info:[...]` links a test to Info Lab articles.
  - The 3rd grade entry has `teachers` (each with a library level and library day).
  - A closure (an event with "no school" in its words) gives its last day as `to`, as Thanksgiving and winter break do:
    the library-day reminder skips any day the school is closed.
- **`SPELL_LISTS`**: `closed`, `aror`, `erirur`, each with its word list, a pattern and syllable chunks.
  `spellListNow()` picks the list for the next spelling test on the calendar.
  - A new list means adding the words, an entry here, and `spell:'<key>'` on the test's event.
- **`MATH_FILES` / `MATH_V`**: which banks each grade loads. A new unit gets its own file, a place in this list, and a
  raised `MATH_V`.
- **Stories:** the `STORIES` list, with categories in `CATS`. 5th-grade summary questions use the harder choices in
  `SUM5` (`sumHard()`).
  - In every multiple-choice question, the right answer must **not** be the longest one. Readers had learned to pick
    the longest; 442 questions were rewritten on 3 Dec. In the data the right answer is always first (the app shuffles),
    and `tools/check.mjs` holds the rule for every quiz table (stories, biographies, chapter books, Info Lab,
    checkpoints): the right answer may be strictly the longest no more often than chance, and never by 20% and 5
    letters. When it fails, make a wrong answer as long (a true detail from the page makes a good one).
  - "Choose two" (`multi`) questions have their first *n* options right, and those must not be the longest ones.
- **Treasures:** `TSETS` (80 treasures plus the Christmas Village set). The 5th grader had collected every treasure, so
  add a new set when asked for more.

- **Reports to a phone:** Grown-ups › Daily reading report › 📱 Send to my phone shows one QR code per reader. The
  phone opens it with the Camera app, or with Page Quest's own 📷 Scan a report. The code carries the report itself;
  nothing goes over the internet. The phone keeps every day's log and the 30 newest whole reports, and can back the
  log up to Files and restore it.

## Math questions

Each file in `math/` adds skills to `window.MathSkills`, keyed `g3.<name>` or `g5.<name>`:
`{name, unit, gen(R, lvl), warm}`. `unit` is an id in `MATH_UNITS` (or `'xmas'`), `warm: true` puts the skill in the
warm-up, and the files load in `MATH_FILES` order, a later file replacing an earlier skill with the same key. Each new
skill gets its short name in `MATH_ORDER`, which sets the order the children see (`tools/check.mjs` fails until it is
there).

`gen(R, lvl)` makes one problem at level 1, 2 or 3 from `R`, the seeded random numbers (`R.rand()`, `R.int(lo, hi)`,
`R.pick(list)`, `R.shuffle(list)`, `R.chance(p)`), and returns:

| Field | What |
|---|---|
| `q` | The question, plain words |
| `kind` | `'choice'` (2 to 6 `choices`, the answer `a` among them exactly once, no two alike; the app shuffles them), `'multi'` (choose `n`; `a` is the list of right choices), `'num'` (`a` is a number typed on the keypad: 9 keys at most; checked to 0.000001), or `'plot'` (`a` is `[x, y]` on a `grid` picture) |
| `unit` | Shown beside the answer box, always plural (a singular "dollar" there gives away an answer of 1). The answer line makes it singular for 1 or −1 ("1 hour", "1 foot") and sets %, ° and ¢ against the number. `'$'` and `'dollars'` print money as money: "$2.90", "2.90 dollars" |
| `model` | A picture `mathModel()` draws: `numberline`, `array`, `groups`, `blocks`, `fraction`, `fpics`, `polygon`, `shapes`, `grid`, `bars`, `picto`, `clock`, `coins`, `rect`, `table` |
| `hint`, `steps` | One sentence behind 💡 Hint; the worked steps behind 🪜 Show me how, also shown with the answer after a miss |
| `fact` | `'7x8'` or `'56/7'` (`g3.facts`), `'sq49'` (`g5.squares`, `g5.sqword`): a missed fact comes back in Focus facts |

Writing them: made-up names only; plurals that agree ("1 apple", "2 apples"); money with two decimals ($2.50); the
right choice not always the longest; no picture that shows the answer the question asks for. `tools/check.mjs` runs
300 problems at each level from every skill and fails on a throw, an answer that cannot be typed, a broken choice list,
a picture that does not draw, or a kind of question (the same skill, the same first three words) whose right answer is
the longest choice in 75% of its problems when chance would be 25 points less. It fails too on a kind whose question changes but whose right
answer is the same one in 75% of its problems (a true-or-false bank picks a true statement half the time: `tfPick` in
`math/g3geo.js`). `node tools/check.mjs --leans` lists the kinds that come closest. A word answer is the easy one to get wrong: when the right answer is a whole sentence, write
some wrong ones that are as long (`fairDs` in `math/g5y.js` picks them). Where the wrong answers are fixed sentences, give
each a long and a short wording and pick one at random ("What mistake did X make?" in `math/g3x.js`), so the longest
answer is neither always right nor always wrong. Changing a math file means raising `MATH_V` in `index.html` and the math `?v=` in
`sw.js` together.

## Releasing

1. Work on a branch; `main` is what the iPads run.
2. Raise `CACHE` in `sw.js`, and the `?v=` number of every versioned file that changed, in `index.html` and `sw.js`
   alike (`MATH_V` for math).
3. Run `node tools/check.mjs` (it needs `git fetch origin main` to compare with what is live). It must end
   `ALL CHECKS PASSED`.
4. Walk each changed screen in Chromium (see **Testing**).
5. Open a pull request. Merge to `main` only when Brad says "Merge". The iPads pick the release up the next time the app
   opens on Wi-Fi; one already open reloads itself at the next calm moment (the home screen or the reader list).

## Seasonal: Christmas, through 2 Jan

- `isHoliday()` is true from 1 Dec to 2 Jan.
- In that window, the following show up automatically:
  - the holiday stories (category `holiday`, first on the shelf)
  - the advent calendar
  - the holiday math banks (`g3xmas`, `g5xmas`, first in the math list)
  - Santa hats, snow and the banner
- **The advent calendar opens one door a day, with no reading needed** (Brad: "Don't make the advent calendar based on
  reading time. Just daily opening").
- From 3 Jan it all stops on its own. Nothing to remove.

## Decisions already made (don't undo them)

- **Reading time** counts every kind of reading toward the 20 minutes: reading aloud, quiet reading of the child's own
  book, chapters, the Fluency Gym. Brad: "Just open it to any reading."
- **Opening a story or chapter goes to the text first**, not to a question.
- **Names in stories are easy to read**, last names especially.
- **The microphone:** Safari on the iPad can ask permission again, and the app cannot stop that. A "tap Allow" note
  appears before reading aloud, and Grown-ups has the steps (Settings › Safari › Microphone).
- **Spelling:** the 3rd grade spelling test moved to after winter break, and practice continues until then.

## The recurring job: "check email for the teachers"

1. Search Gmail for the newest messages from the three teachers and from the elementary school. These come as
   newsletters, often with a PDF or image attached. Photos of spelling lists also come in the chat.
2. For each grade, update `SCHOOL[g].from`, `learn` and `events`, adding tests, homework, events and breaks with
   their dates. Add a spelling list or math bank when a new test needs one.
3. Raise `CACHE` (and `MATH_V` if a math file changed), run `node tools/check.mjs`, test, commit and push to `main`.
   Then tell Brad what was added, by grade.

## Testing

`node tools/check.mjs` holds the rules that can be read from the files (see the top of that file for the list). There
is no browser test suite in the repository. Check changes in Chromium with Playwright: open `index.html` from a local
server, make a profile, and walk the screen that changed. The service worker only registers over https, so register it
by hand in a test. Look for script errors in the console. Photograph a screen at iPad width (about 820 px) when
something visible changed, and at phone width (about 390 px) for the Grown-ups screens a phone shows.

## Ideas not built yet

None are queued. Things Brad has liked before: more Christmas content, harder 5th-grade questions, more treasures.
After New Year, a winter (January) theme could take over from the Christmas one if he asks.
