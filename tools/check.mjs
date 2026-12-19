#!/usr/bin/env node
// Page Quest release checks. Run before every commit and before every release:
//   node tools/check.mjs            every check; exits 1 and names each failure
//   node tools/check.mjs --leans    also print the answer-length tables: every reading quiz, and the math questions
//                                   whose right answer is most often the longest choice
// Plain Node 18 or newer, nothing to install. It only reads files: it never changes one.
//
// What it holds:
//   1. Every script parses (the app page's own scripts, sw.js, cheer.js, games, math).
//   2. sw.js saves every file the app asks for, under the very address the app asks for (the same ?v= number), and every
//      file it lists exists. A different number is a different address: the iPad would download the file a second time
//      and never read the saved copy.
//   3. A file that changed since main carries a new ?v= number, and CACHE is raised when anything shipped changed (only
//      when git and origin/main are there; otherwise it says it skipped). A file is read from the iPad's cache first, so
//      a changed file under an old number never reaches an iPad that has the old one.
//   4. Every math skill is named in MATH_ORDER and every name there is a skill; each skill's problems keep the contract
//      (HANDOFF.md, "Math questions"): 300 problems at each level, none throws, every number answer can be typed in
//      9 keys, every choice list (2 to 6 choices) holds the answer once and no repeats, every picture draws. And no kind
//      of question (one skill's questions that start with the same three words, names and numbers set aside) has its
//      right answer as the longest choice in 75% of its problems or more, when chance would be 25 points less: the
//      children had learned to pick the longest choice. Nor, when its question changes, the same right answer that often
//      ("False" had been the safe guess in some true-or-false questions).
//   5. The reading quizzes do not lean on length: in each quiz table the right answer is strictly the longest no more
//      often than chance allows, and no right answer stands out as longest by 20% and 5 letters (the children had
//      learned to pick the longest answer). Choose-two questions do not have their right answers as the longest ones.
//   6. The saved-data key is still 'pagequest.v1', and no file holds an email address (the repository is public).
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SHOW_LEANS = process.argv.includes('--leans');
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; return c; };
const section = t => console.log('\n' + t);

// ---- reading the app's own source ----
// The end of the bracketed text that starts at src[i] ("(", "[" or "{"), skipping strings, template literals, comments
// and regular expressions. Enough of JavaScript for this file; it throws rather than guess.
const KW = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await']);
function regexCanStart(src, i){
  let j = i - 1; while (j >= 0 && /\s/.test(src[j])) j--;
  if (j < 0) return true;
  const c = src[j];
  if (/[\w$]/.test(c)){ let k = j; while (k >= 0 && /[\w$]/.test(src[k])) k--; return KW.has(src.slice(k + 1, j + 1)); }
  return !/[)\]}]/.test(c);
}
function skipQuote(src, i){ const q = src[i]; for (i++; i < src.length; i++){ if (src[i] === '\\') i++; else if (src[i] === q) return i; else if (src[i] === '\n') break; } throw new Error('a string does not end'); }
function skipRegex(src, i){ let cls = false; for (i++; i < src.length; i++){ const c = src[i]; if (c === '\\') i++; else if (c === '[') cls = true; else if (c === ']') cls = false; else if (c === '/' && !cls){ while (/[a-z]/.test(src[i + 1])) i++; return i; } else if (c === '\n') break; } throw new Error('a regular expression does not end'); }
function skipTemplate(src, i){ for (i++; i < src.length; i++){ const c = src[i]; if (c === '\\') i++; else if (c === '`') return i; else if (c === '$' && src[i + 1] === '{') i = matchEnd(src, i + 1); } throw new Error('a template does not end'); }
function matchEnd(src, i){
  let depth = 0;
  for (; i < src.length; i++){
    const c = src[i];
    if (c === '/' && src[i + 1] === '/'){ i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && src[i + 1] === '*'){ i = src.indexOf('*/', i + 2) + 1; continue; }
    if (c === '"' || c === "'"){ i = skipQuote(src, i); continue; }
    if (c === '`'){ i = skipTemplate(src, i); continue; }
    if (c === '/' && regexCanStart(src, i)){ i = skipRegex(src, i); continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}'){ depth--; if (!depth) return i; }
  }
  throw new Error('a bracket does not close');
}
const html = read('index.html');
// the app's main script: the longest inline script on the page
const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const main = inline.reduce((a, b) => b.length > a.length ? b : a, '');
// a top-level const's value (an array or object literal), evaluated on its own
function constValue(name){
  const m = new RegExp('^const ' + name + ' = ', 'm').exec(main); if (!m) throw new Error('no const ' + name);
  const at = m.index + m[0].length;
  return vm.runInNewContext('(' + main.slice(at, matchEnd(main, at) + 1) + ')');
}
// a top-level function's source text
function fnSource(name){
  const m = new RegExp('^function ' + name + '\\(', 'm').exec(main); if (!m) throw new Error('no function ' + name);
  const close = matchEnd(main, m.index + m[0].length - 1), body = main.indexOf('{', close);
  return main.slice(m.index, matchEnd(main, body) + 1);
}

// ---- 1. every script parses ----
section('1. Every script parses');
const parses = (code, name) => { try { new vm.Script(code, { filename: name }); return ok(true, name); } catch (e){ return ok(false, `${name}: ${e.message}`); } };
inline.forEach((s, i) => parses(s, `index.html, inline script ${i + 1} of ${inline.length}`));
const dir = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).sort();
['sw.js', 'cheer.js', ...dir('games').map(f => 'games/' + f), ...dir('math').map(f => 'math/' + f)].forEach(f => parses(read(f), f));

// ---- 2. the service worker saves what the app asks for ----
section('2. The service worker saves every file the app asks for, under the same address');
const swSrc = read('sw.js');
const sw = (() => { const box = {}; new Function('box', swSrc.replace(/self\.addEventListener[\s\S]*$/, '') + '\n;box.CACHE = CACHE; box.CORE = CORE; box.REST = REST;')(box); return box; })();
const swList = [...sw.CORE, ...sw.REST], swSet = new Set(swList);
const vOf = (list, re) => [...new Set(list.map(u => (re.exec(u) || [])[1]).filter(Boolean))];
const missingFiles = swList.filter(u => u !== './' && !fs.existsSync(path.join(ROOT, u.split('?')[0])));
ok(!missingFiles.length, `every file sw.js lists exists (${swList.length} listed)` + (missingFiles.length ? ': missing ' + missingFiles.join(', ') : ''));
// what the page asks for by a fixed address: fonts, cheer.js, the code reader
const fixed = [...new Set(html.match(/[\w/.-]+\.(?:js|woff2)\?v=\d+/g) || [])].filter(u => !/^(?:games|math)\//.test(u));
const notSaved = fixed.filter(u => !swSet.has(u));
ok(fixed.length >= 3 && !notSaved.length, `the page's fixed addresses are saved: ${fixed.join(', ')}` + (notSaved.length ? ' — not saved: ' + notSaved.join(', ') : ''));
// games: the number the page asks for, and one saved address per game file
const gameV = (/'games\/' \+ id \+ '\.js\?v=(\d+)'/.exec(main) || [])[1];
const swGames = swList.filter(u => u.startsWith('games/')), swGameV = vOf(swGames, /\?v=(\d+)/);
ok(gameV && swGameV.length === 1 && swGameV[0] === gameV, `games: the page asks for ?v=${gameV}, sw.js saves ?v=${swGameV.join(', ')}`);
const gameFiles = dir('games').map(f => f.replace(/\.js$/, '')), swGameIds = swGames.map(u => u.slice(6).split('.js')[0]);
const breakIds = constValue('BREAK_LIST').map(g => g.id);
ok(gameFiles.join() === [...swGameIds].sort().join(), `every game file is saved (${gameFiles.length})` + (gameFiles.join() === [...swGameIds].sort().join() ? '' : `: files ${gameFiles.join(' ')} / saved ${swGameIds.join(' ')}`));
const noFile = breakIds.filter(id => !gameFiles.includes(id));
ok(!noFile.length, `every Brain Break game has its file (${breakIds.length})` + (noFile.length ? ': no file for ' + noFile.join(', ') : ''));
// math: MATH_V and MATH_FILES against what sw.js saves
const mm = /const MATH_FILES = (\{[^;]*?\}), MATH_V = (\d+);/.exec(main);
ok(!!mm, 'MATH_FILES and MATH_V are found');
const MATH_FILES = vm.runInNewContext('(' + mm[1] + ')'), MATH_V = mm[2];
const swMath = swList.filter(u => u.startsWith('math/')), swMathV = vOf(swMath, /\?v=(\d+)/);
const mathWant = [...new Set(Object.values(MATH_FILES).flat())].map(f => `math/${f}.js?v=${MATH_V}`).sort();
ok(mathWant.join() === [...swMath].sort().join(), `math: sw.js saves exactly the files the page loads, at ?v=${MATH_V}` + (mathWant.join() === [...swMath].sort().join() ? '' : ` — page ${mathWant.join(' ')} / sw.js ${swMath.join(' ')} (sw.js numbers ${swMathV.join(', ')})`));
// g5.js is an empty file kept for one release: a page from before it (open on an iPad for days) still asks for it, and
// the new worker has already dropped its saved copy. Delete it, and this line, at the next release.
const KEPT_FOR_OLD_PAGES = ['g5.js'];
const unloaded = dir('math').filter(f => !mathWant.includes(`math/${f}?v=${MATH_V}`) && !KEPT_FOR_OLD_PAGES.includes(f));
ok(!unloaded.length, 'every math file on disk is loaded by the page' + (unloaded.length ? ': never loaded ' + unloaded.join(', ') : ` (${KEPT_FOR_OLD_PAGES.join(', ')} is kept for pages from before this release)`));

// ---- 3. against main: a changed file has a new number, and CACHE is raised ----
section('3. A file changed since main has a new ?v= number, and CACHE is raised');
let mainRef = null;
try { execFileSync('git', ['-C', ROOT, 'rev-parse', '--verify', '-q', 'origin/main'], { stdio: 'pipe' }); mainRef = 'origin/main'; } catch (e) {}
if (!mainRef) console.log('  skip  no origin/main here (run `git fetch origin main` to check this)');
else {
  const atMain = f => { try { return execFileSync('git', ['-C', ROOT, 'show', `${mainRef}:${f}`], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString('utf8'); } catch (e){ return null; } };
  const mainSw = atMain('sw.js'), mainHtml = atMain('index.html') || '';
  const mainCache = mainSw && (/const CACHE = '([^']+)'/.exec(mainSw) || [])[1];
  // a versioned file: changed content needs a number main did not use for it
  const mainNum = f => { if (f.startsWith('math/')) return (/MATH_V = (\d+)/.exec(mainHtml) || [])[1]; if (f.startsWith('games/')) return (/'games\/' \+ id \+ '\.js\?v=(\d+)'/.exec(mainHtml) || [])[1]; const e = f.replace(/[.]/g, '\\.'); return (new RegExp(e + '\\?v=(\\d+)').exec(mainHtml) || [])[1]; };
  const stale = [];
  for (const u of sw.REST){ const f = u.split('?')[0], v = (/\?v=(\d+)/.exec(u) || [])[1], was = atMain(f); if (was == null || !v) continue;
    if (was !== read(f) && mainNum(f) === v) stale.push(`${f} (still ?v=${v})`); }
  ok(!stale.length, 'every file that changed since main has a new ?v= number' + (stale.length ? ': ' + stale.join(', ') : ''));
  const shipped = ['index.html', 'sw.js', 'cheer.js', 'manifest.webmanifest', ...swList.filter(u => u !== './').map(u => u.split('?')[0])];
  const changed = [...new Set(shipped)].filter(f => fs.existsSync(path.join(ROOT, f)) && atMain(f) !== read(f));
  ok(!changed.length || mainCache !== sw.CACHE, changed.length ? `CACHE is ${sw.CACHE} (main ${mainCache}); ${changed.length} shipped files changed` : `nothing shipped changed since main (CACHE ${sw.CACHE})`);
}

// ---- 4. math ----
section('4. Math: every skill is in MATH_ORDER, and its problems keep the contract');
const MATH_ORDER = constValue('MATH_ORDER'), UNITS = constValue('MATH_UNITS');
const modelTypes = new Set([...fnSource('mathModel').matchAll(/m\.type === '(\w+)'/g)].map(m => m[1]));
const helpers = fnSource('esc') + '\n' + fnSource('mkR') + '\n' + fnSource('mathModel');
const N = 300; // 150 missed a kind of question that comes up 1 time in 20: too few of it to judge its lengths
// a question's first three words with names and numbers set aside: "Ava has 12 apples" and "Ben has 7 apples" are one kind
const mathNames = new Set();
for (const f of new Set(Object.values(MATH_FILES).flat())) for (const m of read(`math/${f}.js`).matchAll(/NAMES = \[([^\]]*)\]/g)) for (const n of m[1].matchAll(/'([A-Z][a-z]+)'/g)) mathNames.add(n[1]);
const nameRe = mathNames.size ? new RegExp('\\b(' + [...mathNames].join('|') + ")('s)?\\b", 'g') : /(?!)/g;
const plain = q => q.replace(nameRe, 'X').replace(/[−-]?\$?\d[\d,.]*(\/\d+)?/g, '#').replace(/\s+/g, ' ').trim(), stem = q => plain(q).split(' ').slice(0, 3).join(' ');
for (const band of Object.keys(MATH_FILES)){
  const ctx = vm.createContext({ console });
  vm.runInContext('var window = globalThis;\n' + helpers, ctx);
  try { for (const f of MATH_FILES[band]) vm.runInContext(read(`math/${f}.js`), ctx, { filename: `math/${f}.js` }); }
  catch (e){ ok(false, `grade ${band}: a math file threw while loading: ${e.message}`); continue; }
  const M = vm.runInContext('window.MathSkills', ctx), pre = 'g' + band + '.';
  const keys = Object.keys(M).filter(k => k.startsWith(pre)).map(k => k.slice(pre.length)), order = MATH_ORDER[band];
  const unnamed = keys.filter(k => !order.includes(k)), gone = order.filter(k => !keys.includes(k));
  ok(!unnamed.length && !gone.length, `grade ${band}: ${keys.length} skills, each named in MATH_ORDER` + (unnamed.length ? '; not named: ' + unnamed.join(' ') : '') + (gone.length ? '; named but not a skill: ' + gone.join(' ') : ''));
  const wrongBand = Object.keys(M).filter(k => !k.startsWith(pre));
  ok(!wrongBand.length, `grade ${band}: every skill loaded for this grade is a grade ${band} skill` + (wrongBand.length ? ': ' + wrongBand.join(' ') : ''));
  const unitIds = new Set((UNITS[band] || []).map(u => u.id));
  const problems = {}, kinds = new Map();
  const bad = (k, why) => { (problems[k] = problems[k] || new Set()).add(why); };
  for (const k of Object.keys(M).filter(x => x.startsWith(pre))){
    const S = M[k];
    if (typeof S.gen !== 'function' || typeof S.name !== 'string' || !S.name.trim()) { bad(k, 'no gen or no name'); continue; }
    if (S.unit && !unitIds.has(S.unit) && S.unit !== 'xmas') bad(k, `unit ${S.unit} is not in MATH_UNITS`);
    for (const lvl of [1, 2, 3]) for (let i = 0; i < N; i++){
      ctx.__k = k; ctx.__seed = (1000003 + i * 7919 + lvl * 104729) % 1e9; ctx.__lvl = lvl;
      let pr;
      try { pr = vm.runInContext('window.MathSkills[__k].gen(mkR(__seed), __lvl)', ctx, { timeout: 3000 }); }
      catch (e){ bad(k, 'gen threw: ' + String(e && e.message || e).slice(0, 100)); continue; }
      if (!pr || typeof pr !== 'object'){ bad(k, 'gen returned ' + typeof pr); continue; }
      if (typeof pr.q !== 'string' || !pr.q.trim()) bad(k, 'the question is empty');
      const texts = [pr.q, pr.hint, pr.unit, ...(Array.isArray(pr.steps) ? pr.steps : []), ...(Array.isArray(pr.choices) ? pr.choices : []), ...(Array.isArray(pr.a) ? pr.a : [pr.a])].filter(x => x != null);
      if (texts.some(t => /undefined|NaN|\[object |Infinity/.test(String(t)))) bad(k, 'a machine word in the text ("undefined", "NaN")');
      if (pr.steps !== undefined && (!Array.isArray(pr.steps) || pr.steps.some(s => typeof s !== 'string' || !s.trim()))) bad(k, 'steps is not a list of sentences');
      if (pr.kind === 'choice'){
        const s = Array.isArray(pr.choices) ? pr.choices.map(String) : [];
        if (s.length < 2 || s.length > 6) bad(k, `${s.length} choices`);
        if (new Set(s).size !== s.length) bad(k, 'two choices are the same');
        if (s.filter(x => x === String(pr.a)).length !== 1) bad(k, 'the answer is not among the choices exactly once');
        const L = s.map(x => x.length), ai = s.indexOf(String(pr.a));
        if (ai >= 0 && s.length >= 2){ const key = k + ' | ' + stem(pr.q), g = kinds.get(key) || { n:0, longest:0, chance:0, ans:new Map(), qs:new Set() }; kinds.set(key, g);
          g.n++; g.chance += 1 / s.length; if (L[ai] > Math.max(...L.filter((_, j) => j !== ai))) g.longest++;
          g.ans.set(s[ai], (g.ans.get(s[ai]) || 0) + 1); g.qs.add(plain(pr.q)); }
      } else if (pr.kind === 'multi'){
        const c = Array.isArray(pr.choices) ? pr.choices : [];
        if (!Array.isArray(pr.a) || pr.a.length !== pr.n || pr.a.some(x => !c.includes(x)) || pr.a.length >= c.length || new Set(c.map(String)).size !== c.length) bad(k, 'a choose-several question is not well formed');
      } else if (pr.kind === 'num'){
        if (typeof pr.a !== 'number' || !isFinite(pr.a)) bad(k, 'a number answer is not a number');
        else {
          if (Object.is(pr.a, -0)) bad(k, 'a number answer is negative zero');
          let typeable = false; for (let d = 0; d <= 6 && !typeable; d++){ let t = pr.a.toFixed(d); if (d) t = t.replace(/\.?0+$/, ''); if (t.length <= 9 && Math.abs(parseFloat(t) - pr.a) < 1e-6) typeable = true; }
          if (!typeable) bad(k, 'a number answer cannot be typed in 9 keys: ' + pr.a);
        }
      } else if (pr.kind === 'plot'){
        if (!Array.isArray(pr.a) || pr.a.length !== 2 || !pr.a.every(Number.isInteger) || !pr.model) bad(k, 'a plot question is not well formed');
      } else bad(k, 'unknown kind ' + pr.kind);
      if (pr.fact != null && !/^(\d+x\d+|\d+\/\d+|sq\d+)$/.test(pr.fact)) bad(k, 'fact key ' + pr.fact + ' is not 7x8, 56/7 or sq49');
      if (pr.model){
        if (!modelTypes.has(pr.model.type)) bad(k, 'picture type ' + pr.model.type + ' is not one mathModel draws');
        else { ctx.__m = pr.model; let svg = '';
          try { svg = vm.runInContext('mathModel(__m)', ctx, { timeout: 3000 }); } catch (e){ bad(k, 'the picture threw: ' + e.message); }
          if (!svg) bad(k, 'the picture draws nothing (' + pr.model.type + ')');
          else if (/NaN|undefined|Infinity/.test(svg.replace(/aria-label="[^"]*"/g, ''))) bad(k, 'the picture has NaN or undefined in it (' + pr.model.type + ')'); }
      }
    }
  }
  const ks = Object.keys(problems);
  ok(!ks.length, `grade ${band}: ${N} problems at each level from every skill keep the contract` + (ks.length ? ':\n         ' + ks.map(k => `${k}: ${[...problems[k]].slice(0, 3).join('; ')}`).join('\n         ') : ''));
  const kr = [...kinds].map(([key, g]) => ({ key, n:g.n, rate:g.longest / g.n, ch:g.chance / g.n })).filter(r => r.n >= 20).sort((a, b) => b.rate - a.rate);
  const say = r => `${r.key}: ${Math.round(100 * r.rate)}% of ${r.n} (chance ${Math.round(100 * r.ch)}%)`, leans = kr.filter(r => r.rate >= 0.75 && r.rate > r.ch + 0.25);
  ok(!leans.length, `grade ${band}: no kind of question has its right answer as the longest choice far more often than chance` + (leans.length ? ':\n         ' + leans.map(say).join('\n         ') : ''));
  if (SHOW_LEANS) { console.log(`  grade ${band}, the kinds of question whose right answer is most often the longest choice:`); for (const r of kr.slice(0, 12)) console.log('    ' + say(r)); }
  // one right answer most of the time, in a kind whose question changes (3 or more different questions once names and
  // numbers are set aside: "To round # to the nearest ten" always looks at the ones digit, and that is the lesson)
  const same = [...kinds].map(([key, g]) => { const [top, c] = [...g.ans].sort((x, y) => y[1] - x[1])[0]; return { key, n:g.n, top, share:c / g.n, ch:g.chance / g.n, qs:g.qs.size }; })
    .filter(r => r.n >= 20 && r.qs >= 3 && r.share >= 0.75 && r.share > r.ch + 0.25);
  ok(!same.length, `grade ${band}: no kind of question has the same right answer most of the time` + (same.length ? ':\n         ' + same.map(r => `${r.key}: "${r.top.slice(0, 40)}" in ${Math.round(100 * r.share)}% of ${r.n} (chance ${Math.round(100 * r.ch)}%)`).join('\n         ') : ''));
}

// ---- 5. reading quizzes do not lean on length ----
section('5. Reading quizzes: the right answer is not the longest more often than chance');
// In the data the right answer is always first (the app shuffles); a choose-two question has its n right answers first.
const TABLES = ['STORIES', 'BIOS', 'BIOS2', 'SERIES', 'BOOKS1', 'BOOKS2', 'BOOKS3', 'BOOKS4', 'BOOKS5', 'INFO3', 'INFO5', 'CHECKS'];
const rows = [];
for (const t of TABLES){
  let data; try { data = constValue(t); } catch (e){ ok(false, `${t}: could not be read (${e.message})`); continue; }
  let lists = 0, longest = 0, chance = 0; const strong = [], multiTop = [];
  const one = (o, where) => { if (!Array.isArray(o) || o.length < 2) return; lists++; chance += 1 / o.length;
    const L = o.map(x => String(x).length), second = Math.max(...L.slice(1));
    if (L[0] > second) longest++;
    if (L[0] >= second * 1.2 && L[0] - second >= 5) strong.push(`${where}: "${String(o[0]).slice(0, 50)}…" ${L[0]} letters, the others ${L.slice(1).join('/')}`); };
  const walk = (x, where) => {
    if (Array.isArray(x)) return x.forEach((y, i) => walk(y, `${where}[${i}]`));
    if (!x || typeof x !== 'object') return;
    const here = x.id ? `${t} ${x.id}` : where;
    if (x.t === 'two' && x.a && x.b){ one(x.a.o, here + ' part A'); one(x.b.o, here + ' part B'); }
    else if (x.t === 'multi' && Array.isArray(x.o)){ const L = x.o.map(s => String(s).length); if (Math.min(...L.slice(0, x.n)) > Math.max(...L.slice(x.n))) multiTop.push(`${here}: the ${x.n} right answers are the longest`); }
    else if (typeof x.q === 'string' && Array.isArray(x.o)) one(x.o, here);
    for (const [k, v] of Object.entries(x)) if (v && typeof v === 'object' && !(x.t === 'two' && (k === 'a' || k === 'b'))) walk(v, here);
  };
  walk(data, t);
  const rate = lists ? longest / lists : 0, ch = lists ? chance / lists : 0;
  rows.push({ t, lists, longest, rate, ch, strong, multiTop });
}
if (SHOW_LEANS) { console.log('  table     lists  right is longest  chance  stand-outs  choose-two'); for (const r of rows) console.log(`  ${r.t.padEnd(8)} ${String(r.lists).padStart(6)}  ${String(r.longest).padStart(5)} (${Math.round(100 * r.rate)}%)       ${Math.round(100 * r.ch)}%    ${String(r.strong.length).padStart(4)}        ${r.multiTop.length}`); }
for (const r of rows){
  ok(r.rate <= r.ch + 0.02, `${r.t}: the right answer is strictly the longest in ${r.longest} of ${r.lists} lists (${Math.round(100 * r.rate)}%; chance ${Math.round(100 * r.ch)}%)`);
  ok(!r.strong.length, `${r.t}: no right answer stands out as the longest` + (r.strong.length ? ':\n         ' + r.strong.slice(0, 12).join('\n         ') + (r.strong.length > 12 ? `\n         … and ${r.strong.length - 12} more` : '') : ''));
  if (r.multiTop.length || r.t.startsWith('INFO') || r.t === 'CHECKS') ok(!r.multiTop.length, `${r.t}: no choose-two question has its right answers as the longest` + (r.multiTop.length ? ': ' + r.multiTop.join('; ') : ''));
}

// ---- 6. the saved data and the public repository ----
section('6. Saved data and the public repository');
ok(/^const KEY = 'pagequest\.v1';/m.test(main), "the saved-data key is still 'pagequest.v1' (renaming it would lose every reader's progress)");
const textFiles = ['index.html', 'sw.js', 'cheer.js', 'manifest.webmanifest', 'README.md', 'HANDOFF.md', ...dir('games').map(f => 'games/' + f), ...dir('math').map(f => 'math/' + f), 'tools/check.mjs'].filter(f => fs.existsSync(path.join(ROOT, f)));
const mails = textFiles.flatMap(f => (read(f).match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}/g) || []).map(m => `${f}: ${m}`));
ok(!mails.length, 'no file holds an email address' + (mails.length ? ': ' + mails.join(', ') : ''));

console.log(fails ? `\n${fails} FAILED` : '\nALL CHECKS PASSED');
process.exit(fails ? 1 : 0);
