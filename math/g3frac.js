// Page Quest math: grade 3 fractions question bank (FCPS Unit 5 "Fractions Part 1" / Virginia SOL 3.NS.3).
// Denominators 2, 3, 4, 5, 6, 8 and 10 only. Region (area), length (number line, fraction strips) and set models;
// naming, comparing, composing and decomposing fractions, and improper fractions and mixed numbers made of unit fractions.
// Contract: see g3.js. Every answer is computed from the generated numbers, and every drawing is built from the same numbers.
// Adds seven skills: g3.fracname, g3.fracline, g3.fracset, g3.fraccmp, g3.fracdecomp, g3.fracmixed, g3.fracpic.
(function(){
  const M = window.MathSkills = window.MathSkills || {};

  // ---------- helpers ----------
  const NAMES = ['Sam','Maya','Leo','Ava','Ben','Lily','Max','Emma','Noah','Mia','Zoe','Eli','Ruby','Omar','Nora','Jack','Ivy','Luis','Grace','Owen'];
  const name = R => R.pick(NAMES);
  function names2(R){ const a = R.pick(NAMES); let b = R.pick(NAMES); while (b === a) b = R.pick(NAMES); return [a, b]; }
  function names3(R){ const s = R.shuffle(NAMES.slice()); return s.slice(0, 3); }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const DENS = [2, 3, 4, 5, 6, 8, 10];
  const DEN = { 1:[2, 3, 4, 6, 8], 2:[2, 3, 4, 5, 6, 8, 10], 3:[2, 3, 4, 5, 6, 8, 10] };
  const FNAME = { 2:['half','halves'], 3:['third','thirds'], 4:['fourth','fourths'], 5:['fifth','fifths'], 6:['sixth','sixths'], 8:['eighth','eighths'], 10:['tenth','tenths'] };
  const NUMW = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty',
    'twenty-one','twenty-two','twenty-three','twenty-four','twenty-five','twenty-six','twenty-seven','twenty-eight','twenty-nine','thirty'];
  const fw = (k, d) => `${NUMW[k]} ${k === 1 ? FNAME[d][0] : FNAME[d][1]}`; // "three eighths"
  const pn = (d, k) => k === 1 ? FNAME[d][0] : FNAME[d][1];               // "eighth" / "eighths"
  const pl = (n, one, many) => n === 1 ? one : (many || one + 's');
  // a value and its unit, plural only above 1: "3/4 yard", "4/4 mile", "1 1/4 yards"
  const withU = (s, one, many) => `${s} ${val(s) > 1 ? many : one}`;
  const fr = (n, d) => `${n}/${d}`;
  // a mixed number (or a whole number when nothing is left over)
  function mx(n, d){ const w = Math.floor(n / d), r = n % d; return r ? (w ? `${w} ${r}/${d}` : `${r}/${d}`) : String(w); }
  const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const sum = a => a.reduce((x, y) => x + y, 0);
  const ALL = [1, 2, 3], L23 = [2, 3];
  function T(lv, f){ f.lv = lv; return f; }
  function run(types, R, lvl){ const ok = types.filter(t => t.lv.includes(lvl)); return R.pick(ok)(R, lvl); }
  const den = (R, l, min) => R.pick(DEN[l].filter(d => d >= (min || 2)));
  const numOf = (R, d) => R.int(1, d - 1);

  // the value of a choice: '3/4', '1 3/4', '2', or a sum like '1/4 + 2/4'. NaN for words and symbols.
  function val(s){ s = String(s).trim();
    if (s.includes('+')) { const v = s.split('+').map(val); return v.some(isNaN) ? NaN : sum(v); }
    let m;
    if ((m = /^(\d+) (\d+)\/(\d+)$/.exec(s))) return +m[1] + m[2] / m[3];
    if ((m = /^(\d+)\/(\d+)$/.exec(s))) return m[1] / m[2];
    if (/^\d+$/.test(s)) return +s;
    return NaN; }
  // only the unit's denominators, never 0 on top of a lone fraction, never a 0 denominator
  function okFracs(s){ const fs = String(s).match(/\d+\/\d+/g) || [];
    return fs.every(f => { const [a, b] = f.split('/').map(Number); return DENS.includes(b) && a > 0; }); }
  // answer first, then up to 4 unique distractors whose VALUE is not the answer's (so an equal fraction is never a second right answer)
  function choices(ans, ds, n, fb){ n = n || 5; const out = [String(ans)], av = val(ans);
    for (const d of ds){ const s = String(d);
      const mp = /^(\d+) (\d+)\/(\d+)/.exec(s); if (mp && +mp[2] >= +mp[3]) continue; // a mixed number's fraction part is less than 1
      if (!s || out.includes(s) || /NaN|undefined|Infinity|-/.test(s) || !okFracs(s)) continue;
      const v = val(s); if (!isNaN(av) && !isNaN(v) && Math.abs(v - av) < 1e-9) continue;
      out.push(s); if (out.length === n) break; }
    // short of choices: add near misses with the same top or bottom number (only where any other value is wrong)
    const m = /^(\d+)\/(\d+)$/.exec(String(ans));
    if (fb !== false && m && out.length < 4){ const a = +m[1], b = +m[2];
      for (const s of DENS.filter(x => x !== b).map(x => fr(a, x)).concat(range(1, 2 * b).map(x => fr(x, b)))){ const v = val(s);
        if (out.includes(s) || !okFracs(s) || Math.abs(v - val(ans)) < 1e-9) continue; out.push(s); if (out.length === 4) break; } }
    return out; }
  // the usual mistakes with k/d: count the unshaded, flip it, total parts wrong, off by one
  const fracDs = (k, d) => [fr(d - k, d), fr(d, k), fr(k, d - k), fr(k + 1, d), fr(k - 1, d), fr(k, d + 2), fr(k, d - 2), fr(k + 2, d), fr(1, d)];
  // more fallbacks with the same bottom number, so a choice list is never short
  const sameDen = (k, d, top) => range(1, top || d).filter(x => x !== k).map(x => fr(x, d));
  const SYM = ['<', '>', '='];
  const YN = ['Yes', 'No'], TF = ['True', 'False'];

  // ---------- drawings ----------
  const fracM = (d, k, shape) => ({ type:'fraction', parts:d, shaded:k, shape:shape || 'bar' });
  const shp = R => R.pick(['bar', 'circle']);
  // A rectangle (200 x 195 box) cut into d equal strips, the first k shaded. One polygon: the cut lines are walked down and back
  // (no area), and the unshaded strips are walked twice in opposite directions so they cancel and stay white; the outline stays whole.
  function rectPts(d, k, rows, box){ const [x0, y0, x1, y1] = box || [25, 30, 175, 165], P = [];
    const pt = (a, b) => rows ? [x0 + (b - y0) * (x1 - x0) / (y1 - y0), y0 + (a - x0) * (y1 - y0) / (x1 - x0)] : [a, b]; // rows: turn strips into rows
    const w = (x1 - x0) / d, xs = x0 + k * w;
    P.push(pt(x0, y0));
    for (let i = 1; i < d; i++){ const x = x0 + i * w; P.push(pt(x, y0), pt(x, y1), pt(x, y0)); }
    P.push(pt(x1, y0), pt(x1, y1), pt(x0, y1), pt(x0, y0));
    if (k < d){ P.push(pt(xs, y0), pt(xs, y1), pt(x1, y1), pt(x1, y0), pt(xs, y0)); }
    return P.map(p => p.map(v => Math.round(v * 10) / 10)); }
  const rectM = (d, k, rows) => ({ type:'polygon', pts:rectPts(d, k, rows), noDots:true });
  // several equal wholes side by side: n parts shaded in all, each whole cut into d
  function wholesM(d, n, count, rows){ const items = [];
    for (let i = 0; i < count; i++){ const k = Math.max(0, Math.min(d, n - i * d)); items.push({ pts:rectPts(d, k, rows, [20, 20, 180, 180]), noDots:true }); }
    return { type:'shapes', items }; }
  // a set of counters: the first k filled, the rest empty rings (shuffled)
  const RING = 'M22 98 A78 78 0 1 0 178 98 A78 78 0 1 0 22 98 Z';
  function setM(R, n, k, kinds){ let items;
    if (kinds) items = [...Array(k)].map(() => kinds[0]).concat([...Array(n - k)].map((_, i) => kinds[1 + (i % (kinds.length - 1))]));
    else items = [...Array(k)].map(() => ({ circle:true })).concat([...Array(n - k)].map(() => ({ curve:RING, open:true })));
    return { type:'shapes', items:R.shuffle(items).map(x => Object.assign({}, x)) }; }
  const KIND = { circle:{ circle:true }, triangle:{ shape:'triangle' }, square:{ shape:'square' }, star:{ shape:'star' }, hexagon:{ shape:'hexagon' } };
  const nl = (max, d, points) => ({ type:'numberline', min:0, max, step:1 / d, label:1, points });
  // a square cut into 4 parts that are NOT equal, or ones that are
  const SQ = [[30, 25], [170, 25], [170, 165], [30, 165]];
  function cutsFor(d, equal, R){ const x0 = 30, x1 = 170, y0 = 25, y1 = 165, W = x1 - x0;
    if (equal){ const opts = [() => range(1, d - 1).map(i => [x0 + i * W / d, y0, x0 + i * W / d, y1]), () => range(1, d - 1).map(i => [x0, y0 + i * W / d, x1, y0 + i * W / d])];
      if (d === 4) opts.push(() => [[100, y0, 100, y1], [x0, 95, x1, 95]], () => [[x0, y0, x1, y1], [x1, y0, x0, y1]]);
      if (d === 2) opts.push(() => [[x0, y0, x1, y1]]);
      return R.pick(opts)().map(c => c.map(v => Math.round(v * 10) / 10)); }
    // unequal: cut positions that are clearly uneven
    for (let t = 0; t < 50; t++){ const cs = range(1, d - 1).map(() => R.int(8, 92) / 100).sort((a, b) => a - b), gaps = [cs[0]].concat(cs.slice(1).map((c, i) => c - cs[i]), [1 - cs[cs.length - 1]]);
      if (Math.min(...gaps) > .07 && Math.max(...gaps) - Math.min(...gaps) > .22){ const v = R.chance(.5);
        return cs.map(c => v ? [Math.round(x0 + c * W), y0, Math.round(x0 + c * W), y1] : [x0, Math.round(y0 + c * W), x1, Math.round(y0 + c * W)]); } }
    return d === 2 ? [[60, y0, 60, y1]] : range(1, d - 1).map(i => [x0 + Math.round(W * Math.pow(i / d, 2)), y0, x0 + Math.round(W * Math.pow(i / d, 2)), y1]); }
  const cutM = (cuts) => ({ type:'polygon', pts:SQ, cuts, noDots:true });

  // contexts
  const WHOLE = [['pizza','slices'], ['pie','slices'], ['cake','pieces'], ['sandwich','pieces'], ['chocolate bar','pieces'], ['garden','beds'], ['quilt','squares'], ['pan of brownies','brownies'], ['window','panes'], ['flag','stripes']];
  const COLORS = ['red','blue','green','yellow','orange','purple'];
  const SETS = [['marbles','marble'], ['crayons','crayon'], ['balloons','balloon'], ['buttons','button'], ['stickers','sticker'], ['apples','apple'], ['fish','fish'], ['cars','car'], ['beads','bead'], ['blocks','block']];
  const GROUPS = [['kids in a group','kid'], ['students on a team','student'], ['children at the park','child'], ['friends at a party','friend']];

  // ======================= g3.fracname: name the fraction =======================
  const NAME_T = [
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), ans = fr(k, d);
      return { q:'What fraction of the shape is shaded?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, d)).concat(sameDen(k, d))), model:fracM(d, k, shp(R)),
        hint:'Count all the equal parts for the bottom number. Count the shaded parts for the top number.', steps:[`There are ${d} equal parts in all. That is the denominator (bottom).`, `${k} ${pl(k, 'part is', 'parts are')} shaded. That is the numerator (top).`, `So ${ans} of the shape is shaded.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), rows = R.chance(.5), ans = fr(k, d);
      return { q:`This rectangle is cut into equal ${rows ? 'rows' : 'columns'}. What fraction is shaded?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, d)).concat(sameDen(k, d))), model:rectM(d, k, rows),
        hint:'How many equal parts make the whole rectangle? How many of them are shaded?', steps:[`The rectangle has ${d} equal ${rows ? 'rows' : 'columns'}.`, `${k} of them ${pl(k, 'is', 'are')} shaded.`, `${k} out of ${d} is ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), ans = fr(d - k, d), sh = R.chance(.5) ? fracM(d, k, shp(R)) : rectM(d, k, R.chance(.5));
      return { q:'What fraction of the shape is NOT shaded?', kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(k, d), fr(d - k, k), fr(d, d - k), fr(d - k + 1, d), fr(d - k - 1, d)]).concat(sameDen(d - k, d))), model:sh,
        hint:'Count the white parts. Then count all the parts.', steps:[`There are ${d} equal parts.`, `${k} ${pl(k, 'is', 'are')} shaded, so ${d} − ${k} = ${d - k} ${pl(d - k, 'is', 'are')} white.`, `So ${ans} is not shaded.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), ans = fr(1, d);
      return { q:'The whole is cut into equal parts. What fraction is ONE part?', kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(d, 1), fr(1, d === 10 ? 8 : d + (d === 6 ? 2 : 1)), fr(1, d === 2 ? 3 : d - 1), fr(d - 1, d), fr(2, d)])), model:fracM(d, 1, shp(R)),
        hint:'One part out of all the equal parts is a unit fraction: 1 on top.', steps:[`The whole has ${d} equal parts.`, `One part is 1 out of ${d}.`, `So one part is ${ans}, a unit fraction.`] }; }),
    T(ALL, (R, l) => { const d = R.pick([2, 3, 4, 5, 6].filter(x => x <= (l === 1 ? 4 : 6))), equal = R.chance(.5), ans = equal ? 'Yes' : 'No';
      return { q:`Is this square cut into ${FNAME[d][1]}?`, kind:'choice', a:ans, choices:YN, model:cutM(cutsFor(d, equal, R)),
        hint:`${cap(FNAME[d][1])} means ${d} EQUAL parts. Are all the parts the same size?`, steps:[`Count the parts: there are ${d}.`, equal ? 'All the parts are the same size.' : 'The parts are NOT all the same size.', equal ? `So yes, these are ${FNAME[d][1]}.` : `So no. Parts must be equal to be ${FNAME[d][1]}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5]), A = name(R), equal = R.chance(.5), ans = equal ? 'Yes' : 'No';
      // (it asks about every part: the drawing shades none, and with unequal parts one of them can still be exactly 1/d.
      // A is right half the time, so "No" is not the safe guess)
      return { q:`${A} says each part of this square is 1/${d}. Is ${A} right?`, kind:'choice', a:ans, choices:YN, model:cutM(cutsFor(d, equal, R)),
        hint:'A fraction like 1/' + d + ' needs the whole cut into equal parts.', steps:[`The square has ${d} parts.`, equal ? 'The parts are equal.' : 'The parts are not equal sizes.', equal ? `So each part is 1/${d}. ${A} is right.` : `So the parts are not all 1/${d}. ${A} is not right.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), ans = FNAME[d][1], others = DENS.filter(x => x !== d).map(x => FNAME[x][1]);
      return { q:'What do we call these equal parts?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(others)), model:fracM(d, 0, shp(R)),
        hint:'Count the equal parts. 2 parts are halves, 3 are thirds, 4 are fourths...', steps:[`There are ${d} equal parts.`, `Each part is one ${FNAME[d][0]}.`, `So they are ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), ans = fr(k, d);
      return { q:`How do you write "${fw(k, d)}" as a fraction?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(d, k), fr(k + 1, d), fr(1, d), fr(k, d === 10 ? 8 : d + 2), fr(d - k, d)])),
        hint:'The first word is the top number. The second word tells how many equal parts.', steps:[`"${NUMW[k]}" is the numerator: ${k}.`, `"${pn(d, k)}" means ${d} equal parts: the denominator ${d}.`, `So it is ${ans}.`] }; }),
    T(L23, (R, l) => { const d = den(R, l), k = numOf(R, d), ans = fw(k, d), ws = [fw(d - k, d), FNAME[k] ? `${NUMW[d]} ${pn(k, d)}` : '', `${NUMW[k]} ${pn(d === 10 ? 8 : d === 8 ? 10 : d === 6 ? 8 : d + 1, k)}`, fw(k === d - 1 ? (k - 1 || k + 1) : k + 1, d), `${NUMW[k]} ${pn(d === 2 ? 3 : d - 1 === 7 ? 6 : d - 1 === 9 ? 8 : d - 1, k)}`];
      return { q:`How do you say ${fr(k, d)} in words?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(ws.filter(w => !/undefined/.test(w)))),
        hint:'Read the top number first. The bottom number tells the name of the parts.', steps:[`The top number is ${k}: "${NUMW[k]}".`, `The bottom number is ${d}: the parts are ${FNAME[d][1]}.`, `So ${fr(k, d)} is "${ans}".`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), top = R.chance(.5);
      return { q:`In the fraction ${fr(k, d)}, what is the ${top ? 'numerator (top number)' : 'denominator (bottom number)'}?`, kind:'num', a:top ? k : d,
        hint:'The numerator is on top. The denominator is on the bottom.', steps:[top ? `The numerator is on top: ${k}. It counts the parts we are talking about.` : `The denominator is on the bottom: ${d}. It tells how many equal parts make the whole.`] }; }),
    T(L23, (R, l) => { const d = den(R, l, 3), k = numOf(R, d), top = R.chance(.5), ans = top ? `how many parts we are counting` : `how many equal parts make the whole`;
      // the bottom number's meaning is the longest phrase, so for it a wrong meaning as long is offered half the time
      const rest = R.shuffle(['how big the whole is', 'how many parts are left over', 'how many wholes there are'].concat(top ? [] : ['how many of the equal parts are shaded in']));
      return { q:`In ${fr(k, d)}, what does the ${top ? k : d} tell you?`, kind:'choice', a:ans, choices:choices(ans, [top ? 'how many equal parts make the whole' : 'how many parts we are counting', ...rest]),
        hint:'Top number: the parts we count. Bottom number: the equal parts in one whole.', steps:[top ? `${k} is the numerator, the top number.` : `${d} is the denominator, the bottom number.`, `It tells ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d);
      return { q:`You want to shade ${fr(k, d)} of this ${R.pick(['bar', 'strip'])}. How many parts should you shade?`, kind:'num', a:k, model:fracM(d, 0, 'bar'),
        hint:'The top number tells how many parts to shade.', steps:[`The bar has ${d} equal parts, the same as the bottom number.`, `The top number is ${k}.`, `Shade ${k} ${pl(k, 'part')}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), [w, p] = R.pick(WHOLE), A = name(R), ans = fr(k, d), eat = ['pizza', 'pie', 'cake', 'sandwich', 'chocolate bar', 'pan of brownies'].includes(w);
      const q = eat ? `A ${w} has ${d} equal ${p}. ${A} ate ${k} of them. What fraction of the ${w} did ${A} eat?`
        : w === 'garden' ? `A garden has ${d} equal beds. ${A} planted tomatoes in ${k} of them. What fraction of the garden has tomatoes?`
        : `A ${w} has ${d} equal ${p}. ${k} ${pl(k, 'is', 'are')} blue. What fraction of the ${w} is blue?`;
      return { q, kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, d)).concat(sameDen(k, d))),
        hint:'The parts we are talking about go on top. All the equal parts go on the bottom.', steps:[`The whole ${w} has ${d} equal ${p}: the bottom number.`, `We are talking about ${k} of them: the top number.`, `So the answer is ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), sh = R.pick([fracM(d, k, shp(R)), rectM(d, k, R.chance(.5))]), all = R.chance(.5);
      return { q:all ? 'How many equal parts is the whole cut into?' : 'How many parts are shaded?', kind:'num', a:all ? d : k, model:sh,
        hint:all ? 'Count every part, shaded and white.' : 'Count only the shaded parts.', steps:[all ? `Count all the parts: ${d}.` : `Count the shaded parts: ${k}.`, all ? `That is the denominator.` : `That is the numerator of ${fr(k, d)}.`] }; }),
    T(L23, (R, l) => { const d = den(R, l), k = numOf(R, d), A = name(R), ans = fr(d - k, d), [w, p] = R.pick(WHOLE.slice(0, 5));
      return { q:`${A} cut a ${w} into ${d} equal ${p} and gave away ${k} of them. What fraction of the ${w} does ${A} still have?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k, d), fr(d - k, k), fr(d, d - k), fr(d - k + 1, d), fr(d - k - 1, d)]).concat(sameDen(d - k, d))),
        hint:'Take away the parts given away. The whole still has the same number of parts.', steps:[`${d} − ${k} = ${d - k} ${pl(d - k, p.replace(/s$/, ''), p)} ${pl(d - k, 'is', 'are')} left.`, `The whole had ${d} ${p}.`, `So ${A} still has ${ans}.`] }; }),
    T(L23, (R, l) => { const pr = []; DEN[l].forEach(d => range(1, d - 1).forEach(k => { if (DENS.includes(d - k) && d - k !== k) pr.push([d, k]); })); const [d, k] = R.pick(pr), A = name(R), ok = R.chance(.5), wrong = ok ? fr(k, d) : fr(k, d - k), ans = ok ? 'Yes' : 'No';
      return { q:`${A} looks at this picture and says ${wrong} is shaded. Is ${A} right?`, kind:'choice', a:ans, choices:YN, model:fracM(d, k, shp(R)),
        hint:'Top number: the shaded parts. Bottom number: ALL the parts, shaded and white.', steps:[`There are ${d} parts in all, and ${k} ${pl(k, 'is', 'are')} shaded.`, ok ? `So the shaded fraction is ${fr(k, d)}.` : `${A} used the white parts (${d - k}) as the bottom number.`, ok ? `${A} is right.` : `The shaded fraction is ${fr(k, d)}, so ${A} is not right.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), ans = fr(d, d);
      return { q:'Every part is shaded. What fraction is shaded?', kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(1, d), fr(d - 1, d), fr(0, d), fr(d, 1), fr(2, d)]).concat(['0'])), model:fracM(d, d, shp(R)),
        hint:'All the parts are shaded. Count them for both numbers.', steps:[`There are ${d} equal parts.`, `All ${d} are shaded.`, `So ${ans} is shaded. That is 1 whole!`] }; })
  ];
  M['g3.fracname'] = { name:'Name the fraction', unit:'g3u6', gen(R, lvl){ return run(NAME_T, R, lvl); } };

  // ======================= g3.fracline: number lines and fraction strips =======================
  const lineDs = (k, d) => [fr(k, d + (d >= 8 ? -2 : d === 6 ? 2 : 1)), fr(k + 1, d), fr(k - 1, d), fr(d - k, d), fr(1, k), fr(d, k), fr(k + 2, d)];
  const LINE_T = [
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), ans = fr(k, d);
      return { q:'What fraction is at the dot on the number line?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(lineDs(k, d)).concat(sameDen(k, d))), model:nl(1, d, [{ x:k / d, label:'?' }]),
        hint:'Count the spaces (jumps) from 0 to 1, not the tick marks. Then count jumps from 0 to the dot.', steps:[`From 0 to 1 there are ${d} equal jumps, so each jump is 1/${d}.`, `From 0 to the dot is ${k} ${pl(k, 'jump')}.`, `So the dot is at ${ans}.`] }; }),
    T(L23, (R, l) => { const d = R.pick(l === 2 ? [2, 3, 4] : [2, 3, 4, 5, 6]), W = l === 2 ? 2 : R.int(2, 3), n = R.int(d + 1, W * d - 1), ans = fr(n, d);
      if (n % d === 0) return LINE_T[0](R, l);
      return { q:`What fraction is at the dot? (Count the 1/${d} jumps from 0.)`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(n - d, d), fr(n + 1, d), fr(n - 1, d), fr(d, n % d), fr(n % d, d)])), model:nl(W, d, [{ x:n / d, label:'?' }]),
        hint:`Each whole is cut into ${d} jumps. Keep counting after 1!`, steps:[`Each jump is 1/${d}.`, `From 0 to the dot is ${n} jumps.`, `So the dot is at ${ans} (that is ${mx(n, d)}).`] }; }),
    T(ALL, (R, l) => { const d = den(R, l);
      return { q:'Into how many equal parts is the space from 0 to 1 cut on this number line?', kind:'num', a:d, model:nl(1, d, []),
        hint:'Count the spaces between the tick marks, not the tick marks.', steps:['Count the jumps from 0 to 1.', `There are ${d} equal jumps.`, `So each jump is 1/${d}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = l === 1 ? numOf(R, d) : R.int(2, l === 3 ? 2 * d - 1 : d), A = name(R), ans = fr(k, d), an = R.pick(['frog', 'bunny', 'grasshopper', 'kangaroo']);
      return { q:`${A}'s ${an} starts at 0 and hops ${k} ${pl(k, 'time')}. Each hop is 1/${d}. Where does it land?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(1, d), fr(k, d === 10 ? 8 : d + 2), fr(k + 1, d), fr(k - 1, d), fr(d, k)])), model:nl(k > d ? 2 : 1, d, []),
        hint:`${k} ${pl(k, 'hop')} of 1/${d} is ${k} ${pn(d, k)}.`, steps:[`Each hop is 1/${d}.`, `${k} ${pl(k, 'hop')}: ${[...Array(Math.min(k, 6))].map((_, i) => fr(i + 1, d)).join(', ')}${k > 6 ? ', ...' : ''}.`, `It lands on ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = R.int(1, l === 3 ? 2 * d : d);
      return { q:`How many jumps of 1/${d} does it take to get from 0 to ${fr(k, d)}?`, kind:'num', a:k, model:nl(k > d ? 2 : 1, d, [{ x:k / d, label:fr(k, d) }]),
        hint:`The top number counts the jumps of 1/${d}.`, steps:[`${fr(k, d)} means ${k} ${pn(d, k)}.`, `Each jump is one ${FNAME[d][0]}.`, `So it takes ${k} ${pl(k, 'jump')}.`] }; }),
    T(L23, (R, l) => { const d = den(R, l, 4), ks = R.shuffle(range(1, d - 1)).slice(0, 3), L = ['A', 'B', 'C'], j = R.int(0, 2), ans = L[j];
      return { q:`Which letter is at ${fr(ks[j], d)}?`, kind:'choice', a:ans, choices:L, model:nl(1, d, ks.map((k, i) => ({ x:k / d, label:L[i] }))),
        hint:`Count ${ks[j]} ${pl(ks[j], 'jump')} from 0.`, steps:[`Each jump is 1/${d}.`, `${fr(ks[j], d)} is ${ks[j]} ${pl(ks[j], 'jump')} from 0.`, `That is point ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), A = name(R), ans = fr(k, d);
      return { q:`A race track is 1 mile long. It has markers that cut it into ${d} equal parts. ${A} runs from the start to the ${k === 1 ? 'first' : ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][k]} marker. How far does ${A} run?`, kind:'choice', a:withU(ans, 'mile', 'miles'),
        choices:choices(ans, R.shuffle(lineDs(k, d)).concat(sameDen(k, d))).map(s => withU(s, 'mile', 'miles')), model:nl(1, d, [{ x:k / d, label:A }]),
        hint:`Each part of the track is 1/${d} mile.`, steps:[`The mile is cut into ${d} equal parts, so each part is 1/${d} mile.`, `${A} runs ${k} ${pl(k, 'part')}.`, `${A} runs ${ans} mile.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), A = name(R), ans = fr(k, d), thing = R.pick([['ribbon', 'yard'], ['string', 'foot'], ['rope', 'yard'], ['paper strip', 'foot']]);
      return { q:`A ${thing[0]} is 1 ${thing[1]} long. It is cut into ${d} equal pieces. ${A} uses ${k} ${pl(k, 'piece')}. What fraction of the ${thing[1]} is that?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle(fracDs(k, d)).concat(sameDen(k, d))), model:fracM(d, k, 'bar'),
        hint:`This strip is the whole ${thing[0]}. The shaded pieces are the ones used.`, steps:[`The whole is cut into ${d} equal pieces: the bottom number.`, `${A} uses ${k}: the top number.`, `That is ${ans} of a ${thing[1]}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d);
      return { q:`The dot is at ${fr(k, d)}. How many more jumps of 1/${d} to get to 1?`, kind:'num', a:d - k, model:nl(1, d, [{ x:k / d, label:fr(k, d) }]),
        hint:`1 whole is ${fr(d, d)}. How many more ${FNAME[d][1]} from ${k} to ${d}?`, steps:[`1 = ${fr(d, d)}.`, `${d} − ${k} = ${d - k}.`, `So ${d - k} more ${pl(d - k, 'jump')}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), ans = fr(d, d);
      return { q:`On this number line, which fraction is at the same place as 1?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(1, d), fr(d - 1, d), fr(d + 1, d), fr(0, d), fr(1, 1).replace('1/1', '0')])), model:nl(1, d, [{ x:1, label:'?' }]),
        hint:`Count all the jumps from 0 to 1.`, steps:[`There are ${d} jumps of 1/${d} from 0 to 1.`, `So 1 is the same as ${ans}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5, 6, 8]), n = R.int(1, 3 * d - 1); if (n % d === 0) return LINE_T[4](R, l);
      const w = Math.floor(n / d), ans = `${w} and ${w + 1}`;
      return { q:`On a number line, ${fr(n, d)} is between which two whole numbers?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(['0 and 1', '1 and 2', '2 and 3', '3 and 4'])), model:nl(3, d, []),
        hint:`Each whole number is ${d} jumps of 1/${d}. Where does jump ${n} land?`, steps:[`${w} = ${fr(w * d, d)} and ${w + 1} = ${fr((w + 1) * d, d)}.`, `${n} is between ${w * d} and ${(w + 1) * d}.`, `So ${fr(n, d)} is between ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 3), k = R.int(1, d - 2), next = R.chance(.5), t = next ? k + 1 : k - 1; if (t < 1) return LINE_T[0](R, l);
      const ans = fr(t, d);
      return { q:`The dot is at ${fr(k, d)}. What fraction is at the tick mark just ${next ? 'after (to the right of)' : 'before (to the left of)'} it?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(next ? k - 1 : k + 1, d), fr(k, d === 10 ? 8 : d + 2), fr(k + 2, d), fr(d, k)]).concat(sameDen(t, d))), model:nl(1, d, [{ x:k / d, label:fr(k, d) }]),
        hint:next ? `One more jump of 1/${d}.` : `One jump of 1/${d} back.`, steps:[`Each tick is 1/${d} apart.`, `${next ? `${k} + 1` : `${k} − 1`} = ${t}.`, `So it is ${ans}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5, 6]), k = numOf(R, d), ans = `1 ${fr(k, d)}`, model = { type:'numberline', min:1, max:2, step:1 / d, label:1, points:[{ x:1 + k / d, label:'?' }] };
      return { q:'This number line goes from 1 to 2. What number is at the dot?', kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(k, d), `1 ${fr(k + 1 < d ? k + 1 : k - 1, d)}`, `2 ${fr(k, d)}`, `1 ${fr(d - k, d)}`, fr(k, d === 2 ? 4 : d + 2)])), model,
        hint:`Start at 1. Count the jumps of 1/${d} to the dot.`, steps:[`It starts at 1, and each jump is 1/${d}.`, `The dot is ${k} ${pl(k, 'jump')} past 1.`, `So it is 1 and ${fr(k, d)}: ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), k = numOf(R, d), A = name(R), ans = fr(d - k, d);
      return { q:`${A} walks ${fr(k, d)} of a 1-mile trail. What fraction of the trail is left to walk?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k, d), fr(d - k + 1, d), fr(d - k, k), fr(d, k), fr(d - k - 1, d)]).concat(sameDen(d - k, d))), model:nl(1, d, [{ x:k / d, label:A }]),
        hint:`The whole trail is ${fr(d, d)}. Count the jumps from ${A} to 1.`, steps:[`The whole trail is ${fr(d, d)}.`, `${d} − ${k} = ${d - k}.`, `${ans} of the trail is left.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5, 6, 8]), W = R.int(2, 3), n = W * d, ans = String(W);
      return { q:`The dot is at ${fr(n, d)}. What whole number is that?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(['1', '2', '3', '4', String(n)])), model:nl(3, d, [{ x:W, label:fr(n, d) }]),
        hint:`${d} jumps of 1/${d} make 1 whole.`, steps:[`${d} ${FNAME[d][1]} make 1.`, `${n} ÷ ${d} = ${W}.`, `So ${fr(n, d)} = ${W}.`] }; })
  ];
  M['g3.fracline'] = { name:'Fractions on a number line', unit:'g3u6', gen(R, lvl){ return run(LINE_T, R, lvl); } };

  // ======================= g3.fracset: fractions of a set =======================
  const setN = (R, l) => R.pick(l === 1 ? [2, 3, 4, 6, 8] : DENS);
  const SET_T = [
    T(ALL, (R, l) => { const n = setN(R, l), k = numOf(R, n), [S] = R.pick(SETS), c = R.pick(COLORS), ans = fr(k, n), A = name(R);
      return { q:`${A} has ${n} ${S}. ${cap(NUMW[k])} of them ${pl(k, 'is', 'are')} ${c}. What fraction of the ${S} ${pl(k, 'is', 'are')} ${c}?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, n)).concat(sameDen(k, n))),
        hint:`The whole set is all ${n} ${S}: the bottom number.`, steps:[`There are ${n} ${S} in the set: the bottom number.`, `${k} ${pl(k, 'is', 'are')} ${c}: the top number.`, `So ${ans} of the ${S} ${pl(k, 'is', 'are')} ${c}.`] }; }),
    T(ALL, (R, l) => { const n = R.pick(l === 1 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 8, 10]), k = numOf(R, n), ans = fr(k, n);
      return { q:'What fraction of the counters are shaded?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, n)).concat(sameDen(k, n))), model:setM(R, n, k),
        hint:'Count all the counters for the bottom number. Count the shaded ones for the top number.', steps:[`There are ${n} counters in all.`, `${k} ${pl(k, 'is', 'are')} shaded.`, `So ${ans} are shaded.`] }; }),
    T(ALL, (R, l) => { const n = R.pick(l === 1 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 8, 10]), k = numOf(R, n), ans = fr(n - k, n);
      return { q:'What fraction of the counters are NOT shaded?', kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(k, n), fr(n - k, k), fr(n, n - k), fr(n - k + 1, n), fr(n - k - 1, n)]).concat(sameDen(n - k, n))), model:setM(R, n, k),
        hint:'Count the empty counters. Then count all the counters.', steps:[`There are ${n} counters in all.`, `${k} ${pl(k, 'is', 'are')} shaded, so ${n - k} ${pl(n - k, 'is', 'are')} empty.`, `So ${ans} are not shaded.`] }; }),
    T(ALL, (R, l) => { const sh = R.pick(['triangle', 'square', 'star', 'hexagon']), other = R.pick(['circle', 'triangle', 'square', 'star', 'hexagon'].filter(x => x !== sh)), n = R.int(3, l === 1 ? 5 : 8), k = numOf(R, n);
      if (!DENS.includes(n)) return SET_T[1](R, l);
      const ans = fr(k, n);
      return { q:`What fraction of the shapes are ${sh}s?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, n)).concat(sameDen(k, n))), model:setM(R, n, k, [KIND[sh], KIND[other]]),
        hint:`Count all the shapes for the bottom number. Count the ${sh}s for the top number.`, steps:[`There are ${n} shapes in all.`, `${k} ${pl(k, `is a ${sh}`, `are ${sh}s`)}.`, `So ${ans} of the shapes are ${sh}s.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [2, 3, 4, 5] : DENS), q = R.int(2, l === 1 ? 4 : 6), n = d * q, [S] = R.pick(SETS), A = name(R);
      return { q:`${A} has ${n} ${S}. ${A} gives 1/${d} of them to a friend. How many ${S} does the friend get?`, kind:'num', a:q,
        hint:`Split ${n} into ${d} equal groups. 1/${d} is one group.`, steps:[`Split ${n} into ${d} equal groups.`, `${n} ÷ ${d} = ${q} in each group.`, `1/${d} of ${n} is ${q}.`] }; }),
    T(L23, (R, l) => { const d = R.pick(DENS.filter(x => x > 2)), k = numOf(R, d), q = R.int(2, l === 2 ? 4 : 6), n = d * q, [S] = R.pick(SETS), c = R.pick(COLORS);
      return { q:`There are ${n} ${S} in a bag. ${fr(k, d)} of them are ${c}. How many ${S} are ${c}?`, kind:'num', a:k * q,
        hint:`First find 1/${d} of ${n}. Then take ${k} of those groups.`, steps:[`${n} ÷ ${d} = ${q}, so 1/${d} of ${n} is ${q}.`, `${k} ${pl(k, 'group')} of ${q}: ${k} × ${q} = ${k * q}.`, `So ${k * q} ${S} are ${c}.`] }; }),
    T(ALL, (R, l) => { const n = R.pick(l === 1 ? [4, 6, 8] : [4, 5, 6, 8, 10]), k = numOf(R, n), [gw] = R.pick(GROUPS), ans = fr(k, n), [act, act1] = R.pick([['wear glasses', 'wears glasses'], ['have a dog', 'has a dog'], ['like soccer best', 'likes soccer best'], ['ride the bus', 'rides the bus'], ['have a sister', 'has a sister'], ['brought lunch', 'brought lunch']]);
      return { q:`There are ${n} ${gw}. ${k} of them ${pl(k, act1, act)}. What fraction of the ${gw.split(' ')[0]} ${act}?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(fracDs(k, n)).concat(sameDen(k, n))),
        hint:'All the people in the group make the bottom number.', steps:[`There are ${n} in the group: the bottom number.`, `${k} ${pl(k, act1, act)}: the top number.`, `So the fraction is ${ans}.`] }; }),
    T(ALL, (R, l) => { const n = setN(R, l), k = numOf(R, n), [S, s1] = R.pick(SETS), A = name(R), ans = fr(n - k, n), bad = R.pick(['broken', 'lost', 'used up']);
      return { q:`${A} has ${n} ${S}. ${k} ${pl(k, s1, S)} ${pl(k, 'is', 'are')} ${bad}. What fraction of the ${S} are NOT ${bad}?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k, n), fr(n - k, k), fr(n, n - k), fr(n - k + 1, n), fr(n - k - 1, n)]).concat(sameDen(n - k, n))),
        hint:`Find how many are left first: ${n} − ${k}.`, steps:[`${n} − ${k} = ${n - k} ${pl(n - k, 'is', 'are')} not ${bad}.`, `There are ${n} in all.`, `So ${ans} are not ${bad}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5, 6]), q = R.int(2, l === 2 ? 4 : 5), n = d * q, [S] = R.pick(SETS), c = R.pick(COLORS), A = name(R);
      return { q:`1/${d} of ${A}'s ${S} are ${c}. ${A} has ${q} ${c} ${S}. How many ${S} does ${A} have in all?`, kind:'num', a:n,
        hint:`${q} is one of ${d} equal groups. How many in ${d} groups?`, steps:[`1/${d} means 1 of ${d} equal groups.`, `One group is ${q}.`, `${d} groups: ${d} × ${q} = ${n} ${S}.`] }; }),
    T(ALL, (R, l) => { const n = setN(R, l), k = numOf(R, n), A = name(R), fl = R.pick([['tulips', 'daisies', 'tulip', 'daisy'], ['roses', 'lilies', 'rose', 'lily'], ['carrots', 'beans', 'carrot', 'bean'], ['sunflowers', 'pansies', 'sunflower', 'pansy']]), ans = fr(n - k, n);
      const some = `${k} ${pl(k, 'is a ' + fl[2], 'are ' + fl[0])}`, rest = n - k === 1 ? `the other is a ${fl[3]}` : `the rest are ${fl[1]}`;
      return { q:`${A} planted ${n} plants in a garden. ${some} and ${rest}. What fraction of the plants are ${fl[1]}?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k, n), fr(n - k, k), fr(k, n - k), fr(n - k + 1, n), fr(n - k - 1, n)]).concat(sameDen(n - k, n))),
        hint:`How many are ${fl[1]}? ${n} − ${k}.`, steps:[`${n} − ${k} = ${n - k} ${pl(n - k, fl[3], fl[1])}.`, `There are ${n} plants in all.`, `So ${ans} of the plants are ${fl[1]}.`] }; }),
    T(L23, (R, l) => { let r, b; do { r = R.int(2, 6); b = R.int(2, 6); } while (!DENS.includes(r + b)); const n = r + b, [S] = R.pick(SETS.slice(0, 5)), A = name(R), [c1, c2] = R.shuffle(COLORS.slice()).slice(0, 2), ans = fr(r, n);
      return { q:`${A} has ${r} ${c1} ${S} and ${b} ${c2} ${S}. What fraction of the ${S} are ${c1}?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(r, b), fr(b, n), fr(b, r), fr(n, r), fr(r + 1, n)]).concat(sameDen(r, n))),
        hint:'First find how many there are in all. That is the bottom number.', steps:[`${r} + ${b} = ${n} ${S} in all: the bottom number.`, `${r} are ${c1}: the top number.`, `So ${ans} are ${c1}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5, 6, 8, 10]), k = numOf(R, d), q = R.int(2, 4), n = d * q, [S] = R.pick(SETS), A = name(R);
      return { q:`${A} has ${n} ${S}. ${fr(k, d)} of them are gold. How many are NOT gold?`, kind:'num', a:n - k * q,
        hint:`Find how many are gold first. Then take that away from ${n}.`, steps:[`1/${d} of ${n} is ${n} ÷ ${d} = ${q}.`, `${fr(k, d)} of ${n} is ${k} × ${q} = ${k * q} gold.`, `${n} − ${k * q} = ${n - k * q} are not gold.`] }; }),
    T(ALL, (R, l) => { const n = R.pick(l === 1 ? [2, 3, 4] : [3, 4, 5, 6]), k = numOf(R, n);
      return { q:`How many counters should be shaded to show ${fr(k, n)} of this set?`, kind:'num', a:k, model:setM(R, n, 0),
        hint:'The bottom number is all the counters. The top number is how many to shade.', steps:[`There are ${n} counters, the same as the bottom number.`, `The top number is ${k}.`, `Shade ${k} ${pl(k, 'counter')}.`] }; }),
    T(L23, (R, l) => { const n = R.pick([6, 8, 10]), k = numOf(R, n), A = name(R), ans = fr(k, n), eggs = R.chance(.5);
      return { q:eggs ? `A carton holds ${n} eggs. ${A} used ${k} ${pl(k, 'egg')} to bake. What fraction of the eggs did ${A} use?` : `A box has ${n} juice boxes. ${A}'s team drank ${k}. What fraction of the juice boxes did they drink?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle(fracDs(k, n)).concat(sameDen(k, n))), hint:'All the things in the box make the bottom number.', steps:[`There were ${n} in all.`, `${k} ${pl(k, 'was', 'were')} used.`, `So ${ans} were used.`] }; }),
    T(ALL, (R, l) => { const n = R.pick(l === 1 ? [2, 3, 4] : [3, 4, 5, 6, 8]), k = numOf(R, n), ans = fr(k, n), A = name(R), [S] = R.pick(SETS);
      return { q:`${A} sorted ${S}. Each counter in the picture is one of them, and the shaded ones are new. What fraction are new?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle(fracDs(k, n)).concat(sameDen(k, n))), model:setM(R, n, k), hint:'Count the shaded counters, then count every counter.', steps:[`${n} counters in all.`, `${k} ${pl(k, 'is', 'are')} shaded.`, `${ans} are new.`] }; })
  ];
  M['g3.fracset'] = { name:'Fractions of a set', unit:'g3u6', gen(R, lvl){ return run(SET_T, R, lvl); } };

  // ======================= g3.fraccmp: compare and order =======================
  const sym = (a, b) => Math.abs(a - b) < 1e-9 ? '=' : a > b ? '>' : '<';
  function twoDen(R, l, min){ const pool = DEN[l].filter(d => d > (min || 1)); let x = R.pick(pool), y = R.pick(pool); while (y === x) y = R.pick(pool); return [x, y]; }
  const CMP_T = [
    T(ALL, (R, l) => { const d = den(R, l, 3); let a = numOf(R, d), b = numOf(R, d); while (b === a) b = numOf(R, d); const s = sym(a, b);
      return { q:`Which symbol makes this true?  ${fr(a, d)} ☐ ${fr(b, d)}`, kind:'choice', a:s, choices:SYM, hint:'The bottom numbers match, so the pieces are the same size. Which has more pieces?',
        steps:[`Both are ${FNAME[d][1]}: same size pieces.`, `${Math.max(a, b)} pieces is more than ${Math.min(a, b)}.`, `So ${fr(a, d)} ${s} ${fr(b, d)}.`] }; }),
    T(ALL, (R, l) => { const n = l === 1 ? 1 : R.int(1, 3), [x, y] = twoDen(R, l, n), s = sym(n / x, n / y);
      return { q:`Which symbol makes this true?  ${fr(n, x)} ☐ ${fr(n, y)}`, kind:'choice', a:s, choices:SYM, hint:'The top numbers match. Fewer parts in the whole means bigger pieces.',
        steps:[`Both have ${n} ${pl(n, 'piece')}.`, `${cap(FNAME[Math.min(x, y)][1])} are bigger than ${FNAME[Math.max(x, y)][1]}.`, `So ${fr(n, x)} ${s} ${fr(n, y)}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [2, 4] : [2, 3, 4, 5, 6, 8, 10]), a = R.int(1, d);
      const m = R.pick(DENS.filter(x => x !== d)), s = sym(a / d, m / m);
      return { q:`Which symbol makes this true?  ${fr(a, d)} ☐ ${fr(m, m)}`, kind:'choice', a:s, choices:SYM, hint:`${fr(m, m)} is one whole. Is ${fr(a, d)} a whole, or less?`,
        steps:[`${fr(m, m)} = 1 whole, because every part is there.`, a === d ? `${fr(a, d)} is also 1 whole.` : `${fr(a, d)} is only ${a} of the ${d} parts, less than a whole.`, `So ${fr(a, d)} ${s} ${fr(m, m)}.`] }; }),
    // (no halves here: with d = 2 it can only ask whether 1/2 is equal to 1/2)
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [4, 6, 8] : [4, 6, 8, 10]), k = R.int(1, d - 1), v = k / d, ans = v > .5 ? 'more than 1/2' : v < .5 ? 'less than 1/2' : 'equal to 1/2';
      return { q:`Is ${fr(k, d)} more than, less than, or equal to 1/2?`, kind:'choice', a:ans, choices:['more than 1/2', 'less than 1/2', 'equal to 1/2'], model:fracM(d, k, 'bar'),
        hint:`Half of ${d} parts is ${d / 2} ${pl(d / 2, 'part')}. Compare ${k} to that.`, steps:[`Half of the ${d} parts is ${d / 2}.`, `${k} is ${k > d / 2 ? 'more than' : k < d / 2 ? 'less than' : 'the same as'} ${d / 2}.`, `So ${fr(k, d)} is ${ans}.`] }; }),
    // each answer a third of the time: "equal to 1" came up 1 time in 10, and "greater than 1" (the longest) half the time
    T(L23, (R, l) => { const d = R.pick(DENS), o = R.int(0, 2), n = o === 0 ? R.int(d + 1, 2 * d) : o === 1 ? R.int(1, d - 1) : d, ans = n > d ? 'greater than 1' : n < d ? 'less than 1' : 'equal to 1';
      return { q:`Is ${fr(n, d)} greater than, less than, or equal to 1?`, kind:'choice', a:ans, choices:['greater than 1', 'less than 1', 'equal to 1'],
        hint:`1 whole is ${fr(d, d)}. Compare the top number to ${d}.`, steps:[`1 = ${fr(d, d)}.`, `${n} is ${n > d ? 'more than' : n < d ? 'less than' : 'equal to'} ${d}.`, `So ${fr(n, d)} is ${ans}.`] }; }),
    T(L23, (R, l) => { const d = den(R, l, 4), ks = R.shuffle(range(1, d - 1)).slice(0, 3), up = R.chance(.5), srt = ks.slice().sort((a, b) => up ? a - b : b - a), ans = srt.map(k => fr(k, d)).join(', ');
      const ds = [ks.map(k => fr(k, d)).join(', '), srt.slice().reverse().map(k => fr(k, d)).join(', '), [srt[1], srt[0], srt[2]].map(k => fr(k, d)).join(', '), [srt[0], srt[2], srt[1]].map(k => fr(k, d)).join(', ')];
      return { q:`Put these in order from ${up ? 'least to greatest' : 'greatest to least'}: ${R.shuffle(ks).map(k => fr(k, d)).join(', ')}`, kind:'choice', a:ans, choices:choices(ans, ds, 4),
        hint:'Same bottom number, same size pieces. Order by the top numbers.', steps:[`All are ${FNAME[d][1]}.`, `Order the top numbers: ${srt.join(', ')}.`, `So: ${ans}.`] }; }),
    T(L23, (R, l) => { const n = l === 3 ? R.int(1, 2) : 1, ds = R.shuffle(DEN[l].filter(x => x > n)).slice(0, 3), up = R.chance(.5), srt = ds.slice().sort((a, b) => up ? b - a : a - b), ans = srt.map(x => fr(n, x)).join(', ');
      const alt = [srt.slice().reverse(), [srt[1], srt[0], srt[2]], [srt[0], srt[2], srt[1]]].map(o => o.map(x => fr(n, x)).join(', '));
      return { q:`Put these in order from ${up ? 'least to greatest' : 'greatest to least'}: ${R.shuffle(ds).map(x => fr(n, x)).join(', ')}`, kind:'choice', a:ans, choices:choices(ans, alt, 4),
        hint:'Same top number. The bigger the bottom number, the smaller the pieces.', steps:[`Each has ${n} ${pl(n, 'piece')}.`, `More parts in the whole means smaller pieces.`, `So: ${ans}.`] }; }),
    T(ALL, (R, l) => { const n = l === 1 ? 1 : R.int(1, 3), [x, y] = twoDen(R, l, n), [A, B] = names2(R), big = x < y ? A : B, more = R.chance(.6), ans = more ? big : (big === A ? B : A);
      return { q:`${A} ate ${fr(n, x)} of a pizza. ${B} ate ${fr(n, y)} of a pizza the same size. Who ate ${more ? 'more' : 'less'} pizza?`, kind:'choice', a:ans, choices:[A, B],
        hint:'Same top number. A pizza cut into fewer slices has bigger slices!', steps:[`Both ate ${n} ${pl(n, 'slice')}.`, `${cap(FNAME[Math.min(x, y)][1])} are bigger than ${FNAME[Math.max(x, y)][1]}.`, `So ${ans} ate ${more ? 'more' : 'less'}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 3); let a = numOf(R, d), b = numOf(R, d); while (b === a) b = numOf(R, d); const [A, B] = names2(R), th = R.pick(['ribbon', 'rope', 'string']), long = R.chance(.5), ans = (a > b) === long ? A : B;
      return { q:`${A} has ${fr(a, d)} yard of ${th}. ${B} has ${fr(b, d)} yard of ${th}. Who has the ${long ? 'longer' : 'shorter'} piece?`, kind:'choice', a:ans, choices:[A, B],
        hint:'Both are cut into the same size parts. Compare the top numbers.', steps:[`Both are in ${FNAME[d][1]} of a yard.`, `${Math.max(a, b)} ${FNAME[d][1]} is more than ${Math.min(a, b)}.`, `So ${ans} has the ${long ? 'longer' : 'shorter'} piece.`] }; }),
    // At levels 2-3 neither the tops nor the bottoms need match, so the picture is the only way in: the two values must differ by
    // at least 1/10 (16 units of the 160-unit squares; 3/8 and 4/10 differ by 4). Equal values are redrawn too.
    T(ALL, (R, l) => { let x, y, a, b, t = 0;
      const close = () => Math.abs(a * y - b * x) * 10 < x * y;
      do { [x, y] = twoDen(R, l, 1); a = l === 1 ? 1 : R.int(1, x - 1); b = l === 1 ? 1 : R.int(1, y - 1); } while (l > 1 && close() && ++t < 40);
      const s = sym(a / x, b / y);
      if (s === '=' || (l > 1 && close())) return CMP_T[0](R, l);
      return { q:`These squares are the same size. The first shows ${fr(a, x)} and the second shows ${fr(b, y)}. Which symbol makes this true?  ${fr(a, x)} ☐ ${fr(b, y)}`, kind:'choice', a:s, choices:SYM,
        model:{ type:'shapes', items:[{ pts:rectPts(x, a, false, [20, 20, 180, 180]), noDots:true }, { pts:rectPts(y, b, false, [20, 20, 180, 180]), noDots:true }] },
        hint:'Look at the pictures. Which square has more shaded?', steps:[`${fr(a, x)}: ${a} of ${x} parts shaded.`, `${fr(b, y)}: ${b} of ${y} parts shaded.`, `The picture shows ${fr(a, x)} ${s} ${fr(b, y)}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 4), ks = R.shuffle(range(1, d - 1)).slice(0, l === 1 ? 3 : 4), most = R.chance(.5), a = most ? Math.max(...ks) : Math.min(...ks), ans = fr(a, d);
      return { q:`Which fraction is the ${most ? 'greatest' : 'least'}?`, kind:'choice', a:ans, choices:choices(ans, ks.filter(x => x !== a).map(x => fr(x, d)), 5, false),
        hint:'The pieces are all the same size. Compare the top numbers.', steps:[`All of them are ${FNAME[d][1]}.`, `The ${most ? 'biggest' : 'smallest'} top number is ${a}.`, `So ${ans} is the ${most ? 'greatest' : 'least'}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([4, 6, 8, 10]), h = d / 2, big = R.int(h + 1, d - 1), smalls = R.shuffle(range(1, h)).slice(0, 3), ans = fr(big, d);
      return { q:'Which fraction is greater than 1/2?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(smalls.map(x => fr(x, d)).concat([fr(1, 3), fr(2, 5), fr(1, 4)])), 5, false),
        hint:`1/2 is the same as ${fr(h, d)}. Look for a top number bigger than ${h}.`, steps:[`1/2 = ${fr(h, d)}.`, `${big} is more than ${h}.`, `So ${ans} is greater than 1/2.`] }; }),
    T(ALL, (R, l) => { const n = R.int(1, l === 1 ? 1 : 3), [x, y] = twoDen(R, l, n), [A, B] = names2(R), far = R.chance(.6), ans = ((n / x > n / y) === far) ? A : B;
      return { q:`${A} ran ${fr(n, x)} of a mile on the track. ${B} ran ${fr(n, y)} of a mile. Who ran ${far ? 'farther' : 'a shorter way'}?`, kind:'choice', a:ans, choices:[A, B],
        hint:'Same top number. Fewer parts means each part is longer.', steps:[`Both ran ${n} ${pl(n, 'part')} of a mile.`, `${cap(FNAME[Math.min(x, y)][1])} are longer than ${FNAME[Math.max(x, y)][1]}.`, `So ${ans} ran ${far ? 'farther' : 'a shorter way'}.`] }; }),
    T(L23, (R, l) => { const kind = R.int(0, 2); let a, b, c, d2;
      if (kind === 0){ const [x, y] = twoDen(R, l, 1); a = 1; b = x; c = 1; d2 = y; }
      else if (kind === 1){ const d = den(R, l, 3); a = numOf(R, d); c = numOf(R, d); while (c === a) c = numOf(R, d); b = d; d2 = d; }
      else { const [x, y] = twoDen(R, l, 1); a = x; b = x; c = y; d2 = y; }
      // two wholes are equal, so "=" is shown half the time there (only > and < were shown, and the answer was always False)
      const truth = sym(a / b, c / d2), shown = truth === '=' && R.chance(.5) ? '=' : R.pick(['>', '<']), ans = shown === truth ? 'True' : 'False';
      return { q:`True or false?  ${fr(a, b)} ${shown} ${fr(c, d2)}`, kind:'choice', a:ans, choices:TF,
        hint:kind === 0 ? 'With 1 on top, a bigger bottom number means a smaller piece.' : kind === 1 ? 'Same bottom number: compare the top numbers.' : 'When the top and bottom are the same, it is 1 whole.',
        steps:[kind === 2 ? `${fr(a, b)} = 1 and ${fr(c, d2)} = 1.` : kind === 0 ? `${cap(FNAME[Math.min(b, d2)][1])} are bigger than ${FNAME[Math.max(b, d2)][1]}.` : `${Math.max(a, c)} ${FNAME[b][1]} is more than ${Math.min(a, c)}.`, `Really, ${fr(a, b)} ${truth} ${fr(c, d2)}.`, `So it is ${ans.toLowerCase()}.`] }; }),
    // (with only 1 wrong choice it is the fraction itself, as in "1/6 < ☐" with 3/6 and 1/6: then ask another way)
    T(ALL, (R, l) => { const d = den(R, l, 4), k = numOf(R, d), s = R.pick(SYM.slice(0, 2)), opts = range(1, d - 1).filter(x => sym(x, k) === s), wrong = range(1, d).filter(x => sym(x, k) !== s).map(x => fr(x, d));
      if (!opts.length || wrong.length < 2) return CMP_T[0](R, l);
      const pick = R.pick(opts), ans = fr(pick, d);
      return { q:`Which fraction makes this true?  ${fr(k, d)} ${s === '>' ? '<' : '>'} ☐`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(wrong), 5, false),
        hint:`The bottom numbers match. You need a top number ${s === '>' ? 'bigger' : 'smaller'} than ${k}.`, steps:[`Same size pieces, so compare top numbers.`, `${fr(k, d)} ${s === '>' ? '<' : '>'} ${ans} because ${k} ${s === '>' ? '<' : '>'} ${pick}.`, `So ${ans} works.`] }; }),
    // Each person has a whole of their own, all the same size: three parts of ONE whole would add up to more than the whole.
    T(L23, (R, l) => { const [A, B, C] = names3(R), d = R.pick([4, 5, 6, 8]), ks = R.shuffle(range(1, d - 1)).slice(0, 3);
      const best = ks.indexOf(Math.max(...ks)), ns = [A, B, C];
      const [things, thing, size, verb, stuff] = R.pick([['cakes', 'cake', 'size', 'ate', 'cake'], ['ribbons', 'ribbon', 'length', 'used', 'ribbon'], ['glasses of juice', 'glass', 'size', 'drank', 'juice']]);
      return { q:`Three ${things} are the same ${size}. ${A} ${verb} ${fr(ks[0], d)} of the first ${thing}, ${B} ${verb} ${fr(ks[1], d)} of the second, and ${C} ${verb} ${fr(ks[2], d)} of the third. Who ${verb} the most ${stuff}?`, kind:'choice', a:ns[best], choices:ns,
        hint:'The wholes are the same size and the bottom numbers match. Find the biggest top number.', steps:[`All three ${things} are the same ${size}, and all the parts are ${FNAME[d][1]}.`, `The biggest top number is ${ks[best]}.`, `So ${ns[best]} ${verb} the most ${stuff}.`] }; })
  ];
  M['g3.fraccmp'] = { name:'Compare fractions', unit:'g3u6', gen(R, lvl){ return run(CMP_T, R, lvl); } };

  // ======================= g3.fracdecomp: compose and decompose =======================
  const units = (k, d) => [...Array(k)].map(() => fr(1, d)).join(' + ');
  // two whole numbers 1.. that add to k (k >= 2)
  const split2 = (R, k) => { const a = R.int(1, k - 1); return [a, k - a]; };
  const DEC_T = [
    T(ALL, (R, l) => { const d = den(R, l, 3), k = R.int(2, d - (l === 1 ? 1 : 0));
      return { q:`How many ${R.chance(.5) ? FNAME[d][1] : `1/${d}s`} make ${fr(k, d)}?`, kind:'num', a:k, model:fracM(d, k, 'bar'),
        hint:`${fr(k, d)} means ${k} parts that are each 1/${d}.`, steps:[`${fr(k, d)} = ${units(Math.min(k, 6), d)}${k > 6 ? ' + ...' : ''}.`, `That is ${k} unit fractions of 1/${d}.`, `So ${k} ${FNAME[d][1]} make ${fr(k, d)}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [3, 4, 5] : [3, 4, 5, 6, 8]), k = R.int(2, Math.min(d - 1, 5)), ans = units(k, d);
      const ds = [units(k - 1, d), units(k + 1, d), units(k, k), `${fr(k, d)} + ${fr(1, d)}`, `${fr(1, d)} + ${fr(k, d)}`];
      return { q:`Which shows ${fr(k, d)} as a sum of unit fractions?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(ds), 4), model:fracM(d, k, 'bar'),
        hint:`A unit fraction has 1 on top. You need ${k} of them.`, steps:[`${fr(k, d)} is ${k} parts, each 1/${d}.`, `So write 1/${d} ${k} times.`, `${fr(k, d)} = ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 3), k = R.int(2, d - 1), [a, b] = split2(R, k);
      return { q:`${fr(k, d)} = ${fr(a, d)} + ☐/${d}. What number goes in the box?`, kind:'num', a:b, model:fracM(d, k, 'bar'),
        hint:`How many more ${FNAME[d][1]} do you need to get from ${a} to ${k}?`, steps:[`The bottom numbers stay ${d}.`, `${a} + ? = ${k}, so ? = ${k} − ${a} = ${b}.`, `${fr(k, d)} = ${fr(a, d)} + ${fr(b, d)}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 3), k = R.int(2, d - 1), [a, b] = split2(R, k), ans = `${fr(a, d)} + ${fr(b, d)}`;
      const ds = [`${fr(a, d)} + ${fr(b + 1, d)}`, `${fr(a + 1, d)} + ${fr(b + 1, d)}`, `${fr(a, d)} + ${fr(b, d)}`.replace(`${fr(b, d)}`, fr(Math.max(1, b - 1), d)), `${fr(1, d)} + ${fr(1, d)}`, `${fr(k, d)} + ${fr(1, d)}`];
      return { q:`Which sum is equal to ${fr(k, d)}?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(ds)),
        hint:'Add the top numbers. The bottom number stays the same.', steps:[`For each sum, add the top numbers.`, `${a} + ${b} = ${k}.`, `So ${ans} = ${fr(k, d)}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 3), k = R.int(2, d - (l === 1 ? 1 : 0)), [a, b] = split2(R, k), ans = fr(k, d);
      return { q:`${fr(a, d)} + ${fr(b, d)} = ?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(k, d + d), fr(k + 1, d), fr(k - 1, d), fr(a * b, d)]).concat(sameDen(k, d, d))),
        hint:'Add the top numbers. The pieces stay the same size, so the bottom number does not change.', steps:[`${a} ${pn(d, a)} + ${b} ${pn(d, b)} = ${k} ${pn(d, k)}.`, `The bottom number stays ${d}.`, `So the sum is ${ans}${k === d ? ', which is 1 whole' : ''}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l), a = R.int(1, d - 1);
      return { q:`1 = ${fr(a, d)} + ☐/${d}. What number goes in the box?`, kind:'num', a:d - a, model:fracM(d, a, R.pick(['bar', 'circle'])),
        hint:`1 whole is ${fr(d, d)}. How many more ${FNAME[d][1]} to get from ${a} to ${d}?`, steps:[`1 = ${fr(d, d)}.`, `${d} − ${a} = ${d - a}.`, `1 = ${fr(a, d)} + ${fr(d - a, d)}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick([4, 6, 8, 10]), k = R.int(2, d), [a, b] = split2(R, k), [A, B] = names2(R), ans = fr(k, d);
      return { q:`A pizza is cut into ${d} equal slices. ${A} eats ${fr(a, d)} of the pizza and ${B} eats ${fr(b, d)}. What fraction of the pizza did they eat in all?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k, d * 2 > 10 ? d : d * 2), fr(k + 1, d), fr(Math.max(a, b), d), fr(d - k, d), fr(k - 1, d)]).concat(sameDen(k, d, d))), model:fracM(d, k, 'circle'),
        hint:'Add the slices. The slices are all the same size.', steps:[`${a} ${pl(a, 'slice')} + ${b} ${pl(b, 'slice')} = ${k} slices.`, `Each slice is 1/${d}.`, `They ate ${ans}${k === d ? ', the whole pizza' : ''}.`] }; }),
    T(L23, (R, l) => { const d = den(R, l, 3), k = R.int(2, d), u = R.int(1, k - 1), A = name(R), ans = fr(k - u, d), th = R.pick(['ribbon', 'rope', 'yarn']);
      return { q:`${A} has ${fr(k, d)} yard of ${th}. ${A} uses ${fr(u, d)} yard to wrap a gift. How much ${th} is left?`, kind:'choice', a:withU(ans, 'yard', 'yards'),
        choices:choices(ans, R.shuffle([fr(k + u, d), fr(k - u + 1, d), fr(u, d), fr(k - u - 1, d)]).concat(sameDen(k - u, d, d))).map(s => withU(s, 'yard', 'yards')),
        hint:`Break ${fr(k, d)} into ${fr(u, d)} and the part that is left.`, steps:[`${fr(k, d)} = ${fr(u, d)} + ?`, `${k} − ${u} = ${k - u}.`, `So ${ans} yard is left.`] }; }),
    T(ALL, (R, l) => { const d = R.pick([5, 6, 8, 10]), k = R.int(2, d), [a, b] = split2(R, k), A = name(R), v = R.pick([['carrots', 'beans'], ['corn', 'peas'], ['flowers', 'lettuce']]), ans = fr(k, d);
      return { q:`${A}'s garden has ${d} equal rows. ${A} plants ${v[0]} in ${fr(a, d)} of the garden and ${v[1]} in ${fr(b, d)}. What fraction of the garden is planted?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k, d * 2 > 10 ? d - 1 : d * 2), fr(k + 1, d), fr(d - k, d), fr(k - 1, d)]).concat(sameDen(k, d, d))), model:rectM(d, k, true),
        hint:'Put the two parts together. Add the top numbers.', steps:[`${a} ${pl(a, 'row')} + ${b} ${pl(b, 'row')} = ${k} rows.`, `The garden has ${d} rows.`, `So ${ans} of the garden is planted.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 3), k = R.int(2, d), a = R.int(1, k - 1);
      return { q:`The shaded part shows ${fr(k, d)}. If you split it into ${fr(a, d)} and another part, what is the top number of the other part?`, kind:'num', a:k - a, model:rectM(d, k, false),
        hint:`${fr(k, d)} − ${fr(a, d)}: take ${a} of the ${k} shaded parts away.`, steps:[`There are ${k} shaded parts.`, `${k} − ${a} = ${k - a}.`, `So ${fr(k, d)} = ${fr(a, d)} + ${fr(k - a, d)}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([4, 5, 6, 8, 10]), k = R.int(3, d), [a, b] = split2(R, k), [c, e] = split2(R, k), w = R.chance(.5) ? [a, b + 1] : [a + 1, b + 1], wrong = `${fr(w[0], d)} + ${fr(w[1], d)}`;
      const goods = R.shuffle([`${fr(a, d)} + ${fr(b, d)}`, `${fr(c, d)} + ${fr(e, d)}`, units(k, d).split(' + ').length <= 5 ? units(k, d) : `${fr(1, d)} + ${fr(k - 1, d)}`, `${fr(k - 1, d)} + ${fr(1, d)}`]);
      return { q:`Which is NOT a way to make ${fr(k, d)}?`, kind:'choice', a:wrong, choices:[wrong].concat([...new Set(goods)].filter(s => s !== wrong).slice(0, 3)),
        hint:'Add the top numbers in each one. Which one does not add up to ' + k + '?', steps:[`Each correct way has top numbers that add to ${k}.`, `${wrong}: the top numbers add to ${w[0] + w[1]}, not ${k}.`, `So ${wrong} does not make ${fr(k, d)}.`] }; }),
    // (half the time the sum is right, or "False" is always the answer)
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5]), a = R.int(1, d - 1), b = R.int(1, d - a), A = name(R), ok = R.chance(.5), ans = ok ? 'True' : 'False';
      return { q:`${A} says ${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, ok ? d : 2 * d)}. True or false?`, kind:'choice', a:ans, choices:TF,
        hint:'When you add fractions with the same bottom number, does the size of the pieces change?', steps:[`The pieces are ${FNAME[d][1]} and stay ${FNAME[d][1]}.`, `Add only the top numbers: ${a} + ${b} = ${a + b}.`, `${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}, so it is ${ans.toLowerCase()}.`] }; }),
    T(ALL, (R, l) => { const d = den(R, l, 4), s = R.int(1, d - 3), seq = [s, s + 1, s + 2, s + 3], hole = R.int(1, 3), ans = fr(seq[hole], d);
      return { q:`Count by ${FNAME[d][1]}: ${seq.map((x, i) => i === hole ? '☐' : fr(x, d)).join(', ')}. What goes in the box?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(seq[hole] + 1, d), fr(seq[hole] - 1, d), fr(1, seq[hole] <= 10 && DENS.includes(seq[hole]) ? seq[hole] : d), fr(seq[hole], d === 10 ? 8 : d + 2)]).concat(sameDen(seq[hole], d, d))),
        hint:`Each step adds 1/${d}.`, steps:[`Each number is 1/${d} more than the one before.`, `The top numbers go ${seq.join(', ')}.`, `So the box is ${ans}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([4, 5, 6, 8, 10]), a = R.int(1, 3), b = R.int(1, d - a), k = a + b, ans = fr(k, d);
      return { q:`On the number line, start at 0. Jump ${fr(a, d)}, then jump ${fr(b, d)} more. Where do you land?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle([fr(k + 1, d), fr(k - 1, d), fr(b, d), fr(k, d * 2 > 10 ? d - 1 : d * 2)]).concat(sameDen(k, d, d))), model:nl(1, d, [{ x:a / d, label:fr(a, d) }]),
        hint:`${a} ${pl(a, 'jump')} of 1/${d}, then ${b} more.`, steps:[`First you land on ${fr(a, d)}.`, `${b} more ${pl(b, 'jump')}: ${a} + ${b} = ${k}.`, `You land on ${ans}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([5, 6, 8, 10]), xs = [R.int(1, 3), R.int(1, 3), R.int(1, 3)]; const k = sum(xs); if (k > d) return DEC_T[4](R, l);
      const ans = fr(k, d);
      return { q:`${xs.map(x => fr(x, d)).join(' + ')} = ?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(k + 1, d), fr(k - 1, d), fr(xs[0] * xs[1] * xs[2], d)]).concat(sameDen(k, d, d))),
        hint:'Add all the top numbers. Keep the bottom number.', steps:[`${xs.join(' + ')} = ${k}.`, `The bottom number stays ${d}.`, `So the answer is ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick([2, 3, 4, 6, 8]), k = d, A = name(R), [w, p] = R.pick(WHOLE.slice(0, 5));
      return { q:`${A} cut a ${w} into ${FNAME[d][1]}. How many 1/${d} ${pl(2, p.replace(/s$/, ''))} make the whole ${w}?`, kind:'num', a:k, model:fracM(d, d, ['pizza', 'pie', 'cake'].includes(w) ? 'circle' : 'bar'),
        hint:`The whole is ${fr(d, d)}.`, steps:[`${cap(FNAME[d][1])} means ${d} equal parts.`, `1 whole = ${fr(d, d)}.`, `So ${d} ${p} of 1/${d} make the whole ${w}.`] }; })
  ];
  M['g3.fracdecomp'] = { name:'Compose and decompose fractions', unit:'g3u6', gen(R, lvl){ return run(DEC_T, R, lvl); } };

  // ======================= g3.fracmixed: improper fractions and mixed numbers =======================
  const MDEN = { 1:[2, 3, 4, 6, 8], 2:[2, 3, 4, 5, 6], 3:[2, 3, 4, 5, 6, 8, 10] };
  // an improper fraction n/d greater than 1 that is NOT a whole number
  function imp(R, l, d){ d = d || R.pick(MDEN[l]); const W = l === 1 ? 1 : l === 2 ? R.int(1, 2) : R.int(1, 3), r = R.int(1, d - 1); return [W * d + r, d, W, r]; }
  // mistakes with n/d = W r/d
  const mixDs = (n, d, W, r) => [`${W} ${fr(d - r, d)}`, `${W + 1} ${fr(r, d)}`, W > 1 ? `${W - 1} ${fr(r, d)}` : `${W + 2} ${fr(r, d)}`, `${r} ${fr(W, d)}`.replace(/ 0\/\d+/, ''), `${W} ${fr(r === d - 1 ? r - 1 : r + 1, d)}`, fr(r, d), `${W} ${fr(r, d === 10 ? 8 : d === 8 ? 10 : d + 1 === 7 ? 8 : d + 1)}`];
  const impDs = (n, d, W, r) => [fr(n + 1, d), fr(n - 1, d), fr(W + r, d), fr(W * r + d, d), fr(d, n % 10 === 0 ? 3 : n).replace(/\/(\d+)$/, (m, x) => DENS.includes(+x) ? m : '/' + d), fr(W * d, d), fr(n + d, d)];
  const MIX_T = [
    T(ALL, (R, l) => { const [n, d, W, r] = imp(R, l), ans = mx(n, d);
      return { q:`What mixed number is the same as ${fr(n, d)}?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(mixDs(n, d, W, r))),
        hint:`${d} ${FNAME[d][1]} make 1 whole. How many wholes can you make from ${n} ${FNAME[d][1]}? What is left?`, steps:[`${d} ${FNAME[d][1]} = 1 whole.`, `${n} = ${W} × ${d} + ${r}, so that is ${W} ${pl(W, 'whole')} and ${r} left over.`, `${fr(n, d)} = ${ans}.`] }; }),
    T(ALL, (R, l) => { const [n, d, W, r] = imp(R, l), ans = fr(n, d);
      return { q:`Write ${mx(n, d)} as a fraction.`, kind:'choice', a:ans, choices:choices(ans, R.shuffle(impDs(n, d, W, r))),
        hint:`Each whole is ${fr(d, d)}. Count all the ${FNAME[d][1]}.`, steps:[`${W} ${pl(W, 'whole')} = ${W} × ${d} = ${W * d} ${FNAME[d][1]}.`, `Add the ${r} more: ${W * d} + ${r} = ${n}.`, `So ${mx(n, d)} = ${ans}.`] }; }),
    T(ALL, (R, l) => { const [n, d] = imp(R, l), W = Math.floor(n / d);
      return { q:`How many whole ones are in ${fr(n, d)}?`, kind:'num', a:W, model:nl(Math.ceil(n / d), d, [{ x:n / d, label:fr(n, d) }]),
        hint:`Every ${d} ${FNAME[d][1]} make 1 whole.`, steps:[`${d} ${FNAME[d][1]} = 1 whole.`, `${n} ${FNAME[d][1]} = ${W} ${pl(W, 'group')} of ${d} with ${n % d} left over.`, `So there ${pl(W, 'is', 'are')} ${W} ${pl(W, 'whole')}.`] }; }),
    T(ALL, (R, l) => { const [n, d, W, r] = imp(R, l, R.pick(l === 1 ? [2, 3, 4] : [2, 3, 4, 5, 6])), count = W + 1, ans = fr(n, d);
      return { q:`Each square is 1 whole. What fraction is shaded? (Count the ${FNAME[d][1]}.)`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(n, count * d), fr(r, d), fr(count * d - n, d), fr(n + 1, d), fr(n - 1, d), fr(n, d === 10 ? 8 : d + 2)])),
        model:wholesM(d, n, count, R.chance(.3)), hint:`Each whole is cut into ${d}. Count every shaded part. The bottom number stays ${d}.`,
        steps:[`Each square has ${d} equal parts, so each part is 1/${d}.`, `${W} full ${pl(W, 'square')} = ${W * d} parts, plus ${r} more = ${n} parts.`, `So ${ans} is shaded.`] }; }),
    T(ALL, (R, l) => { const [n, d, W, r] = imp(R, l, R.pick(l === 1 ? [2, 3, 4] : [2, 3, 4, 5, 6])), count = W + 1, ans = mx(n, d);
      return { q:'Each square is 1 whole. What mixed number is shaded?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(mixDs(n, d, W, r).concat([`${count} ${fr(r, d)}`]))),
        model:wholesM(d, n, count, R.chance(.3)), hint:'Count the full squares first. Then count the shaded parts of the last square.',
        steps:[`${W} ${pl(W, 'square is', 'squares are')} all shaded: ${W} ${pl(W, 'whole')}.`, `The last square has ${r} of ${d} parts shaded: ${fr(r, d)}.`, `So ${ans} is shaded.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(MDEN[l]), big = imp(R, l, d), smalls = [fr(R.int(1, d - 1), d), fr(d, d), fr(1, d), fr(Math.max(1, d - 1), d), fr(Math.max(1, d - 2), d), fr(1, R.pick(DENS.filter(x => x !== d))), fr(2, R.pick([3, 4, 5, 6, 8, 10].filter(x => x !== d)))], ans = fr(big[0], d);
      return { q:'Which fraction is greater than 1?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(smalls), 5, false),
        hint:`1 whole is ${fr(d, d)}. Look for a top number bigger than the bottom number.`, steps:[`1 = ${fr(d, d)}.`, `${big[0]} is bigger than ${d}.`, `So ${ans} is greater than 1.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(DEN[l]), W = R.int(2, l === 1 ? 2 : 3);
      return { q:`How many ${FNAME[d][1]} are in ${W} wholes?`, kind:'num', a:W * d, model:wholesM(d, W * d, W),
        hint:`1 whole is ${d} ${FNAME[d][1]}.`, steps:[`1 whole = ${fr(d, d)}.`, `${W} wholes = ${W} × ${d} = ${W * d} ${FNAME[d][1]}.`, `So ${W} = ${fr(W * d, d)}.`] }; }),
    T(L23, (R, l) => { const [n, d, W, r] = imp(R, l), ans = mx(n, d);
      return { q:'What mixed number is at the dot?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(mixDs(n, d, W, r))), model:nl(W + 1, d, [{ x:n / d, label:'?' }]),
        hint:'Find the whole number just before the dot. Then count the jumps after it.', steps:[`The dot is past ${W}.`, `From ${W}, count ${r} more ${pl(r, 'jump')} of 1/${d}.`, `So it is ${ans}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [2, 4] : [2, 3, 4, 6, 8]), [n, , W, r] = imp(R, l, d), A = name(R), ans = mx(n, d), [w, p, ws] = R.pick([['pizza', 'slices', 'pizzas'], ['pie', 'slices', 'pies'], ['sandwich', 'pieces', 'sandwiches'], ['cake', 'pieces', 'cakes']]);
      return { q:`Each ${w} is cut into ${d} equal ${p}. ${A}'s family ate ${n} ${p}. How many ${ws} did they eat? Write it as a mixed number.`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle(mixDs(n, d, W, r))), model:wholesM(d, n, W + 1),
        hint:`Every ${d} ${p} is one whole ${w}.`, steps:[`${d} ${p} = 1 ${w}.`, `${n} ${p} = ${W} whole ${pl(W, w, ws)} and ${r} more ${pl(r, p.replace(/s$/, ''), p)}.`, `That is ${ans} ${ws}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick([2, 3, 4]), [n, , W, r] = imp(R, l, d), A = name(R), ans = mx(n, d), th = R.pick(['ribbon', 'string', 'rope']);
      return { q:`${A} has ${n} pieces of ${th}. Each piece is 1/${d} yard long. Laid end to end, how long are they?`, kind:'choice', a:withU(ans, 'yard', 'yards'),
        choices:choices(ans, R.shuffle(mixDs(n, d, W, r))).map(s => withU(s, 'yard', 'yards')), model:nl(W + 1, d, [{ x:n / d, label:'end' }]),
        hint:`${d} pieces of 1/${d} yard make 1 yard.`, steps:[`${n} pieces of 1/${d} yard = ${fr(n, d)} yards.`, `${d} pieces make 1 yard, so ${n} pieces make ${W} ${pl(W, 'yard')} and ${r} more ${pl(r, 'piece')}.`, `That is ${ans} yards.`] }; }),
    T(L23, (R, l) => { const d = R.pick([2, 3, 4, 5]), [n, , W, r] = imp(R, l, d), A = name(R), ans = fr(n, d);
      return { q:`One lap around the track is 1/${d} mile. ${A} runs ${n} laps. How many miles is that, as a fraction?`, kind:'choice', a:withU(ans, 'mile', 'miles'),
        choices:choices(ans, R.shuffle(impDs(n, d, W, r))).map(s => withU(s, 'mile', 'miles')), hint:`${n} laps of 1/${d} mile is ${n} ${FNAME[d][1]}.`,
        steps:[`Each lap is 1/${d} mile.`, `${n} laps = ${n} ${FNAME[d][1]} = ${ans} miles.`, `That is the same as ${mx(n, d)} miles.`] }; }),
    // >, < and = each a third of the time: against a random whole number up to W + 1 the fraction was greater most of the
    // time, and never equal
    T(L23, (R, l) => { const [n0, d, W] = imp(R, l), eq = R.chance(1 / 3), n = eq ? W * d : n0, cmpW = eq ? W : R.pick([W, W + 1]), s = sym(n / d, cmpW);
      return { q:`Which symbol makes this true?  ${fr(n, d)} ☐ ${cmpW}`, kind:'choice', a:s, choices:SYM,
        hint:`Change ${cmpW} into ${FNAME[d][1]}: ${cmpW} = ${fr(cmpW * d, d)}.`, steps:[`${cmpW} = ${fr(cmpW * d, d)}.`, `Compare ${n} and ${cmpW * d}.`, `So ${fr(n, d)} ${s} ${cmpW}.`] }; }),
    T(ALL, (R, l) => { const d = R.pick(DEN[l]), W = R.int(1, l === 1 ? 2 : 3), ans = fr(W * d, d);
      return { q:`Which fraction is equal to ${W} ${pl(W, 'whole')}?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(W, d), fr(d, W * d > 10 ? d : W * d).replace(`${d}/${d}`, fr(W * d + 1, d)), fr(W * d - 1, d), fr(W * d + 1, d), fr(W + d, d), fr(1, d)])),
        hint:`1 whole = ${fr(d, d)}.`, steps:[`1 whole = ${d} ${FNAME[d][1]}.`, `${W} ${pl(W, 'whole')} = ${W} × ${d} = ${W * d} ${FNAME[d][1]}.`, `So ${ans} = ${W}.`] }; }),
    T(L23, (R, l) => { const [n, d, W, r] = imp(R, l);
      return { q:`${fr(n, d)} = ${W} and ☐/${d}. What number goes in the box?`, kind:'num', a:r,
        hint:`${W} ${pl(W, 'whole uses', 'wholes use')} ${W * d} ${FNAME[d][1]}. How many are left?`, steps:[`${W} = ${fr(W * d, d)}.`, `${n} − ${W * d} = ${r}.`, `So ${fr(n, d)} = ${mx(n, d)}.`] }; }),
    T(ALL, (R, l) => { const [n, d, W, r] = imp(R, l), askW = R.chance(.5), m = mx(n, d);
      return { q:`In the mixed number ${m}, ${askW ? 'how many wholes are there' : `how many ${FNAME[d][1]} are there besides the wholes`}?`, kind:'num', a:askW ? W : r,
        hint:'A mixed number is a whole number and a fraction together.', steps:[`${m} means ${W} ${pl(W, 'whole')} and ${fr(r, d)}.`, askW ? `So there ${pl(W, 'is', 'are')} ${W} ${pl(W, 'whole')}.` : `So there ${pl(r, 'is', 'are')} ${r} ${pn(d, r)} more.`] }; }),
    T(ALL, (R, l) => { const [n, d, W, r] = imp(R, l), ans = fr(n, d);
      return { q:`Count by ${FNAME[d][1]}: ${n} ${FNAME[d][1]} is what fraction?`, kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(d, n).replace(/\/(\d+)$/, (s, x) => DENS.includes(+x) ? s : '/' + d), fr(n - 1, d), fr(n + 1, d), fr(r, d), fr(W, d)])),
        model:nl(W + 1, d, []), hint:`${n} ${FNAME[d][1]} means ${n} jumps of 1/${d}.`, steps:[`Count: ${[...Array(Math.min(n, 5))].map((_, i) => fr(i + 1, d)).join(', ')}, ... ${fr(n, d)}.`, `${n} unit fractions of 1/${d} is ${ans}.`, `That is the same as ${mx(n, d)}.`] }; }),
    T(L23, (R, l) => { const d = R.pick([3, 4, 5, 6, 8]), A = name(R), [n, , W, r] = imp(R, l, d), ans = mx(n, d), w = R.pick(['muffin', 'pancake', 'waffle']);
      return { q:`${A} cut ${w}s into ${FNAME[d][1]}. ${A} has ${n} ${FNAME[d][1]} on a plate. How many ${w}s is that?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle(mixDs(n, d, W, r))), model:wholesM(d, n, W + 1, true), hint:`${d} ${FNAME[d][1]} make one whole ${w}.`,
        steps:[`${d} ${FNAME[d][1]} = 1 ${w}.`, `${n} ${FNAME[d][1]}: ${W} whole ${pl(W, w, w + 's')} and ${r} ${pn(d, r)} left.`, `That is ${ans} ${w}s.`] }; })
  ];
  M['g3.fracmixed'] = { name:'Mixed numbers and fractions greater than 1', unit:'g3u6', gen(R, lvl){ return run(MIX_T, R, lvl); } };

  // ======================= g3.fracpic: picture questions like the unit test =======================
  // The class study guide (Dec 2026) asks mostly with pictures: pick the model or the set that shows a fraction, count shaded
  // parts across several wholes, "choose two" values or pictures, and a point past 1 on a 0-to-2 number line.
  // Model type 'fpics' (index.html, mathModel) draws lettered pictures; each cell is { label, ws:[wholes], plus }.
  // A whole is { t:'circ', d, on:[part numbers] }, { t:'hex', on } (sixths), { t:'grid', r, c, on }, or { t:'set', item, marks:[true/false] }.
  const LET = ['A', 'B', 'C', 'D', 'E', 'F'];
  const GRID = { 2:[1, 2], 3:[1, 3], 4:[2, 2], 5:[1, 5], 6:[2, 3], 8:[2, 4], 10:[2, 5] };
  const onIdx = (R, d, k, scatter) => scatter ? R.shuffle(range(0, d - 1)).slice(0, k).sort((a, b) => a - b) : range(0, k - 1);
  function whole(R, kind, d, k){
    if (kind === 'hex') return { t:'hex', on:onIdx(R, 6, k, R.chance(.3)) };
    if (kind === 'grid'){ const [r, c] = GRID[d]; return { t:'grid', r, c, on:onIdx(R, d, k, R.chance(.5)) }; }
    return { t:'circ', d, on:onIdx(R, d, k, false) }; }
  const kindFor = (R, d) => d === 6 ? R.pick(['hex', 'circ', 'grid']) : R.pick(['circ', 'grid']);
  // put the right cell(s) among the wrong ones; returns the cells with letters and the right letters
  function letter(R, right, wrong){ const all = R.shuffle(right.map(c => ({ c, ok:true })).concat(wrong.map(c => ({ c, ok:false }))));
    return { cells:all.map((x, i) => Object.assign({}, x.c, { label:LET[i] })), ans:all.map((x, i) => x.ok ? LET[i] : null).filter(Boolean) }; }
  const pics = (cells, cols) => ({ type:'fpics', cols:cols || 2, cells });
  // split n shaded parts across m wholes of d parts each, each whole 0..d
  function spread(R, n, m, d){ for (let t = 0; t < 60; t++){ const a = []; let left = n;
      for (let i = 0; i < m; i++){ const rest = (m - 1 - i) * d, lo = Math.max(0, left - rest), hi = Math.min(d, left); const x = i === m - 1 ? left : R.int(lo, hi); a.push(x); left -= x; }
      if (left === 0 && a.every(x => x >= 0 && x <= d)) return a; }
    return null; }
  const SETPIC = [['balls', 'ball', 'with dots'], ['cupcakes', 'cupcake', 'with icing'], ['counters', 'counter', 'shaded']];
  const PIC_T = [
    // which model shows k/d shaded (or a sum of unit fractions)
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [3, 4, 6] : [3, 4, 5, 6, 8]), sumQ = R.chance(.4), k = sumQ ? R.int(2, Math.min(d - 1, 5)) : R.int(1, d - 1), kind = kindFor(R, d);
      const want = k / d, pairs = [[d, d - k], [d, k + 1], [d, k - 1], [d, d]].concat(DENS.filter(x => x !== d && x > k && x <= 10).map(x => [x, k]));
      const seen = new Set(), wrong = [];
      for (const [dd, kk] of R.shuffle(pairs.slice(0, 4)).concat(R.shuffle(pairs.slice(4)))){
        if (kk < 1 || kk > dd || Math.abs(kk / dd - want) < 1e-9 || seen.has(dd + '/' + kk)) continue; seen.add(dd + '/' + kk);
        wrong.push({ ws:[whole(R, dd === 6 && kind === 'hex' ? 'hex' : dd === d ? kind : R.pick(['circ', 'grid']), dd, kk)] }); if (wrong.length === 3) break; }
      const L = letter(R, [{ ws:[whole(R, kind, d, k)] }], wrong), what = sumQ ? units(k, d) : fr(k, d);
      return { q:`Which model is shaded to show ${what}?`, kind:'choice', a:L.ans[0], choices:L.cells.map(c => c.label), model:pics(L.cells),
        hint:sumQ ? `${what} is ${k} ${FNAME[d][1]}. Find the whole cut into ${d} equal parts with ${k} shaded.` : `Find the whole cut into ${d} equal parts, with ${k} of them shaded.`,
        steps:[sumQ ? `${what} = ${fr(k, d)}: ${k} parts that are each 1/${d}.` : `${fr(k, d)} means ${d} equal parts, ${k} shaded.`, 'Check each picture: count all the parts, then the shaded parts.', `Model ${L.ans[0]} has ${d} parts with ${k} shaded.`] }; }),
    // which set shows k/n
    T(ALL, (R, l) => { const n = R.pick(l === 1 ? [4, 6] : [4, 5, 6, 8]), k = R.int(1, n - 1), [S, s1, w] = R.pick(SETPIC);
      const ks = [...new Set([n - k, k + 1, k - 1, R.int(1, n - 1)].filter(x => x >= 1 && x <= n - 1 && x !== k))];
      while (ks.length < 2){ const x = R.int(1, n - 1); if (x !== k && !ks.includes(x)) ks.push(x); }
      const set = c => ({ ws:[{ t:'set', item:s1, marks:R.shuffle([...Array(n)].map((_, i) => i < c)) }] });
      const L = letter(R, [set(k)], ks.slice(0, 3).map(set));
      return { q:`Which set of ${S} shows ${fr(k, n)} ${w}?`, kind:'choice', a:L.ans[0], choices:L.cells.map(c => c.label), model:pics(L.cells),
        hint:`The whole set is all ${n} ${S}. Find the set with ${k} ${w}.`, steps:[`${fr(k, n)}: ${n} ${S} in the set, ${k} of them ${w}.`, `Count the ${S} ${w} in each set.`, `Set ${L.ans[0]} has ${k} of ${n} ${w}.`] }; }),
    // the same part shaded in each of several wholes: what is the total?
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [2, 4] : [2, 3, 4, 6]), per = l === 3 && d > 3 ? R.int(1, 2) : 1, m = R.int(Math.floor(d / per) + 1, Math.min(8, Math.floor(2 * d / per) + 1)), n = m * per;
      if (n % d === 0 || n <= d) return PIC_T[0](R, l);
      const W = Math.floor(n / d), r = n % d, asImp = l > 1 && R.chance(.35), ans = asImp ? fr(n, d) : mx(n, d);
      const ds = asImp ? [fr(per, d), fr(n, d * m <= 10 ? d * m : d + 1), fr(n - 1, d), fr(n + 1, d), fr(m, d)] : [`${W + 1} ${fr(r, d)}`, String(m), fr(per, d), `${W} ${fr(r + 1 < d ? r + 1 : r - 1, d)}`, `${W} ${fr(d - r, d)}`];
      const cells = [...Array(m)].map(() => ({ ws:[{ t:'circ', d, on:range(0, per - 1) }] }));
      return { q:`Each circle is 1 whole, and each is shaded to show ${fr(per, d)}. What is the total value of the shaded parts${asImp ? ', as a fraction' : ''}?`, kind:'choice', a:ans,
        choices:choices(ans, R.shuffle(ds).filter(s => s !== '0' && !/ 0\//.test(s))), model:pics(cells, Math.min(m, 5)),
        hint:`Count every shaded ${FNAME[d][0]}. ${d} ${FNAME[d][1]} make 1 whole.`,
        steps:[`${m} circles × ${per} shaded = ${n} ${FNAME[d][1]}: ${fr(n, d)}.`, `${d} ${FNAME[d][1]} make 1 whole, so ${n} ${FNAME[d][1]} = ${W} ${pl(W, 'whole')} and ${r} left.`, `${fr(n, d)} = ${mx(n, d)}.`] }; }),
    // choose two values for full wholes plus part of one
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [2, 4] : [2, 3, 4]), W = R.int(1, l === 1 ? 2 : 3), r = R.int(1, d - 1), n = W * d + r, im = fr(n, d), mix = mx(n, d);
      const pool = [`${W + 1} ${fr(r, d)}`, (W + 1) * d <= 10 ? fr(n, (W + 1) * d) : fr(n - 1, d), fr(n + 1, d), fr(W + r, d), `${W} ${fr(r, d * 2 <= 10 ? d * 2 : d + 1)}`, fr(n - 1, d)];
      const proper = s2 => { const mm = /^(\d+) (\d+)\/(\d+)$/.exec(s2); return !mm || +mm[2] < +mm[3]; };
      const wrong = [...new Set(pool)].filter(s2 => okFracs(s2) && proper(s2) && Math.abs(val(s2) - n / d) > 1e-9);
      const cells = [...Array(W + 1)].map((_, i) => ({ ws:[{ t:'circ', d, on:range(0, (i < W ? d : r) - 1) }] }));
      return { q:`Each circle is 1 whole. Choose the TWO values that the picture shows.`, kind:'multi', n:2, a:[im, mix], choices:[im, mix].concat(R.shuffle(wrong).slice(0, 3)), model:pics(cells, Math.min(W + 1, 4)),
        hint:`One answer is a fraction greater than 1. The other is a mixed number. They are the same amount.`,
        steps:[`${W} ${pl(W, 'circle is', 'circles are')} all shaded: ${W} ${pl(W, 'whole')} = ${fr(W * d, d)}.`, `The last circle shows ${fr(r, d)}.`, `${fr(W * d, d)} + ${fr(r, d)} = ${im}, and that is the same as ${mix}.`] }; }),
    // choose two pictures that show n/d across two or three wholes
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [3, 4] : [3, 4, 5, 6]), n = R.int(d + 1, (l === 1 ? 2 : R.pick([2, 3])) * d - 1);
      const mFor = t => t > 2 * d ? 3 : R.pick(t > d ? [2, 2, 3] : [2]);
      const cellOf = t => { const m = mFor(t), a = spread(R, t, m, d); return a ? { ws:a.map(x => ({ t:'circ', d, on:range(0, x - 1) })), plus:true, key:a.join(',') } : null; };
      let c1 = cellOf(n), c2 = cellOf(n), tries = 0; while (c1 && c2 && c2.key === c1.key && tries++ < 20) c2 = cellOf(n);
      if (!c1 || !c2 || c1.key === c2.key) return PIC_T[0](R, l);
      const wrong = R.shuffle([n - 1, n + 1, n - 2, n + 2].filter(t => t > 0 && t <= 3 * d)).map(cellOf).filter(Boolean).slice(0, 4);
      const L = letter(R, [c1, c2], wrong);
      return { q:`Each circle is 1 whole. Which TWO choices show ${fr(n, d)}? Choose two answers.`, kind:'multi', n:2, a:L.ans, choices:L.cells.map(c => c.label), model:pics(L.cells),
        hint:`${fr(n, d)} means ${n} shaded ${FNAME[d][1]} in all. Add up the shaded parts in each choice.`,
        steps:[`${fr(n, d)} is ${n} ${FNAME[d][1]}.`, 'In each choice, add the shaded parts of every circle.', `Choices ${L.ans.join(' and ')} each have ${n} shaded ${FNAME[d][1]}.`] }; }),
    // missing fraction on a labeled number line
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [3, 4] : [3, 4, 5, 6, 8]), h = R.int(1, d - 1), ans = fr(h, d);
      const ticks = range(1, d - 1).map(i => ({ x:i / d, label:i === h ? '' : fr(i, d), box:i === h }));
      return { q:'Which fraction goes in the box on the number line?', kind:'choice', a:ans, choices:choices(ans, R.shuffle(lineDs(h, d)).concat(sameDen(h, d))),
        model:{ type:'numberline', min:0, max:1, step:1 / d, label:1, points:[], ticks },
        hint:`Read the fractions next to the box. Each tick adds 1/${d}.`, steps:[`Each jump is 1/${d}.`, `The box is ${h} ${pl(h, 'jump')} from 0.`, `So it is ${ans}.`] }; }),
    // a point past 1 on a 0-to-2 number line
    T(ALL, (R, l) => { const d = R.pick(l === 1 ? [2, 4] : [2, 3, 4, 5]), n = R.int(d + 1, 2 * d - 1), ans = fr(n, d);
      return { q:'What is the fraction at point A?', kind:'choice', a:ans, choices:choices(ans, R.shuffle([fr(n, 2 * d), fr(n - d, d), fr(n + 1, d), fr(n - 1, d)]).concat(sameDen(n, d, 2 * d))), model:nl(2, d, [{ x:n / d, label:'A' }]),
        hint:`Count the jumps from 0 to 1 only: that is the bottom number. Then count the jumps from 0 to A.`,
        steps:[`From 0 to 1 there are ${d} jumps, so each jump is 1/${d} (not 1/${2 * d}: the line goes to 2).`, `From 0 to A is ${n} jumps.`, `So A is at ${ans}, the same as ${mx(n, d)}.`] }; })
  ];
  M['g3.fracpic'] = { name:'Fraction pictures (like the test)', unit:'g3u6', gen(R, lvl){ return run(PIC_T, R, lvl); } };
})();
