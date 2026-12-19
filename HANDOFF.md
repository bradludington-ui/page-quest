# Page Quest: handoff

What the next person (or Claude session) needs to keep Page Quest running. The README describes the app; this
describes how it is kept. Updated 8 Dec 2026.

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
| `index.html` | The whole app (about 8,600 lines): stories, questions, screens, the shop, the school calendar, spelling |
| `sw.js` | The offline copy. `CACHE = 'page-quest-v90'`: **raise the number on every release** or iPads keep the old copy |
| `cheer.js` | Celebrations, played by `Cheer.play(kind)`: soccer (`goal`, `header`, `bicycle`, `freekick`, `slide`, `team`), `trophy`, basketball `swish`, baseball `homerun` and `gymnast`. `soccer` picks a scoring scene and `sport` picks a sport (soccer, basketball, baseball, gymnastics), never the same one twice running. Draws a Santa hat on avatars when `window.Cheer.xmas` is set, but not over a batting helmet or catcher's mask |
| `math/*.js` | Math question banks, loaded on demand: `g3`, `g3geo`, `g3x`, `g3y`, `g3frac`, `g3xmas`; `g5`, `g5x`, `g5y`, `g5xmas` |
| `games/*.js` | Break Zone games, one file each, loaded when opened |
| `lib/jsQR.js` | QR code reading, loaded only when a QR scan is opened |

**Caching:** files loaded with `?v=` are served cache-first. The page itself is network-first, falling back to the saved
copy after 3 seconds. Changing a math file means raising `MATH_V` (now 8) in `index.html`. Changing anything means
raising `CACHE` in `sw.js`.

**Saved data:** `localStorage` key `pagequest.v1`. Never rename it or drop a field a reader already has: that would
erase a child's coins, treasures and history.

## The pieces most often changed

- **`SCHOOL`** (search `const SCHOOL`): one entry per grade (`3`, `5`). Each has `from` (whose newsletter, which week),
  `learn` (what the class is studying), and `events`, a list of `{d:'YYYY-MM-DD', ic, t, about, prep, ...}`.
  - `spell:'<list>'` links a spelling test to a list.
  - `math:[...]` links a math test to question kinds.
  - `info:[...]` links a test to Info Lab articles.
  - The 3rd grade entry has `teachers` (each with a library level).
- **`SPELL_LISTS`**: `closed`, `aror`, `erirur`, each with its word list, a pattern and syllable chunks.
  `spellListNow()` picks the list for the next spelling test on the calendar.
  - A new list means adding the words, an entry here, and `spell:'<key>'` on the test's event.
- **`MATH_FILES` / `MATH_V`**: which banks each grade loads. A new unit gets its own file, a place in this list, and a
  raised `MATH_V`.
- **Stories:** the `STORIES` list, with categories in `CATS`. 5th-grade summary questions use the harder choices in
  `SUM5` (`sumHard()`).
  - In every multiple-choice question, the right answer must **not** be the longest one. Readers had learned to pick
    the longest; 442 questions were rewritten on 3 Dec.
  - The exception is "choose two" (`multi`) questions, where the first *n* options are the right ones.
- **Treasures:** `TSETS` (80 treasures plus the Christmas Village set). The 5th grader had collected every treasure, so
  add a new set when asked for more.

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
3. Raise `CACHE` (and `MATH_V` if a math file changed), test, commit and push to `main`. Then tell Brad what was
   added, by grade.

## Testing

There is no test suite in the repository. Check changes in Chromium with Playwright: open `index.html` from a local
server, make a profile, and walk the screen that changed. The service worker only registers over https, so register it
by hand in a test. Look for script errors in the console. Photograph a screen at iPad width (about 820 px) when
something visible changed.

## Ideas not built yet

None are queued. Things Brad has liked before: more Christmas content, harder 5th-grade questions, more treasures.
After New Year, a winter (January) theme could take over from the Christmas one if he asks.
