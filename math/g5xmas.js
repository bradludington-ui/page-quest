// Page Quest math: grade 5 ADVANCED (Math 6) HOLIDAY practice (December). Christmas-themed word problems on integers,
// order of operations, exponents & perfect squares, ratios & rates, percents & discounts, unit price, multi-step money,
// fractions & decimals, area & perimeter, expressions & one-step equations, and the mean.
// Every answer, hint and step is worked out from the numbers drawn here. A type maker may return null to be drawn again.
(function(){
  const M = window.MathSkills = window.MathSkills || {};
  const MS = '−'; // real minus sign

  // ---------- helpers ----------
  function clean(n){ return Math.round(n * 1e6) / 1e6; }
  function N(n){ n = clean(n); const neg = n < 0; let s = String(Math.abs(n));
    if (Number.isInteger(n) && Math.abs(n) >= 10000) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? MS : '') + s; }
  const P = n => n < 0 ? '(' + N(n) + ')' : N(n);       // negatives in parentheses
  const D = x => '$' + clean(x).toFixed(2);              // money as $1.50
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while (b){ [a, b] = [b, a % b]; } return a || 1; }
  function frac(n, d){ const g = gcd(n, d); return d / g === 1 ? String(n / g) : (n / g) + '/' + (d / g); }
  const SUP = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  const pw = (b, e) => N(b) + String(e).split('').map(c => SUP[c]).join('');
  const NAMES = ['Ava','Ben','Mia','Max','Holly','Ivy','Jo','Kip','Nell','Gus','Tess','Finn','Rosa','Eli','June','Noel','Zed','Lu','Pip','Cora'];
  const ELVES = ['Elf Pip','Elf Twig','Elf Bram','Elf Juniper','Elf Sprig','Elf Tinsel','Elf Pine','Elf Clove'];
  const TOWNS = ['Frostvale','Pine Hollow','Snowcap','Icebrook','Holly Ridge','Cedar Lake'];
  const who = R => R.pick(NAMES);
  const enter = x => D(x).slice(1) !== N(x) ? ` (enter ${N(x)})` : '';      // $3.50 is typed as 3.5
  function choose(ans, cands){ ans = String(ans); const out = [ans]; for (let c of cands){ if (out.length >= 4) break; if (c == null) continue; c = String(c); if (c !== '' && !/NaN|undefined|Infinity/.test(c) && !out.includes(c)) out.push(c); } return out; }
  const Q = (q, a, hint, steps, x) => Object.assign({ q, kind:'num', a:clean(a), hint, steps }, x || {});
  const C = (q, a, ds, hint, steps, x) => { const choices = choose(a, ds); return choices.length < 2 ? null : Object.assign({ q, kind:'choice', a:String(a), choices, hint, steps }, x || {}); };
  // "a 9-inch card", "an 8-inch card": 8, 11, 18 and 80-89 start with a vowel sound
  function aan(n){ const t = String(Math.abs(n)); return t[0] === '8' || t === '11' || t === '18' ? 'an' : 'a'; }
  // a type may return null, so the last resort is a clear error, never a null problem
  function run(R, lvl, T){ const ok = T.filter(t => t.lv.includes(lvl)); for (let g = 0; g < 400; g++){ const p = R.pick(ok).f(R, lvl); if (p) return p; } throw new Error('no problem made'); }

  const XMAS5 = [
    // 1 the temperature drops at the North Pole
    { lv:[1,2,3], f(R, l){ const s = l === 1 ? R.int(2, 15) : R.int(-12, 10), d = R.int(l === 1 ? s + 2 : 5, l === 1 ? s + 15 : 30), e = s - d;
      if (e >= 0) return null;
      return Q(`At the North Pole the temperature was ${N(s)}°F at noon. By midnight it had dropped ${d} degrees. What was the temperature at midnight?`, e,
        'Dropping means subtract. Count down past zero into the negatives.',
        [`Start at ${N(s)} and go down ${d}: ${N(s)} − ${d}.`, s > 0 ? `Going down ${s} reaches 0, then ${d - s} more lands on ${N(e)}.` : s === 0 ? `It starts at 0, so going down ${d} lands on ${N(e)}.` : `It starts below zero, so the number gets more negative: ${P(s)} − ${d} = ${N(e)}.`, `It was ${N(e)}°F at midnight.`],
        // only noon is marked: a dot on the answer, on a line with a tick for every degree, would give it away
        { unit:'°F', model:(() => { const lo = Math.floor(e / 5) * 5 - 5, hi = Math.ceil(Math.max(s, 0) / 5) * 5 + 5, big = hi - lo > 50; return { type:'numberline', min:lo, max:hi, step:big ? 5 : 1, label:big ? 10 : 5, points:[{ x:s, label:'noon' }] }; })() }); } },
    // 2 the temperature rises
    { lv:[1,2,3], f(R, l){ const s = R.int(l === 1 ? -9 : -25, -2), r = R.int(3, l === 1 ? 15 : 35), e = s + r;
      return Q(`The temperature in ${R.pick(TOWNS)} was ${N(s)}°F at 6 a.m. The sun came out and it rose ${r} degrees. What is the temperature now?`, e,
        'Rising means add. Count up from the negative number.',
        [`${P(s)} + ${r}.`, e < 0 ? `Going up ${r} is not enough to reach 0, so the answer is still negative: ${N(e)}.` : `Going up ${-s} reaches 0, then ${r + s} more: ${N(e)}.`, `It is now ${N(e)}°F.`], { unit:'°F' }); } },
    // 3 how many degrees warmer
    { lv:[1,2,3], f(R, l){ const [t1, t2] = R.shuffle(TOWNS).slice(0, 2), a = R.int(l === 1 ? -9 : -30, -1), b = R.int(l === 3 ? -8 : 1, l === 1 ? 12 : 25);
      if (b <= a) return null; const d = b - a;
      return Q(`On Christmas Eve it was ${N(a)}°F in ${t1} and ${N(b)}°F in ${t2}. How many degrees warmer was ${t2}?`, d,
        'Find the distance between the two temperatures: warmer − colder.',
        [`Warmer − colder: ${N(b)} − ${P(a)}.`, `Subtracting a negative is adding: ${N(b)} + ${N(-a)} = ${N(d)}.`, `${t2} was ${N(d)} ${d === 1 ? 'degree' : 'degrees'} warmer.`], { unit:'degrees' }); } },
    // 4 elevation: the sleigh and the ice cave
    { lv:[2,3], f(R, l){ const h = R.int(2, l === 2 ? 9 : 40) * 50, c = R.int(1, l === 2 ? 6 : 20) * 10, d = h + c;
      return Q(`The sleigh flies at ${N(h)} feet above sea level. An elf ice cave is at ${N(-c)} feet (below sea level). How many feet apart are they, up and down?`, d,
        'Distance between a number above zero and one below zero: add their distances from zero.',
        [`The sleigh is ${N(h)} feet above 0. The cave is ${c} feet below 0.`, `${N(h)} − ${P(-c)} = ${N(h)} + ${c} = ${N(d)}.`, `They are ${N(d)} feet apart.`], { unit:'feet' }); } },
    // 5 which town was coldest / warmest (choice)
    { lv:[1,2,3], f(R, l){ const ts = R.shuffle(TOWNS).slice(0, 4), v = []; let g = 0;
      while (v.length < 4 && g++ < 80){ const x = R.int(l === 1 ? -9 : -25, l === 1 ? 9 : 12); if (!v.includes(x) && !v.includes(-x)) v.push(x); }
      if (v.length < 4 || v.filter(x => x < 0).length < 2) return null;
      const cold = R.chance(.6), i = v.indexOf(cold ? Math.min(...v) : Math.max(...v)), ans = ts[i];
      return C(`December morning temperatures: ${ts.map((t, k) => `${t} ${N(v[k])}°F`).join(', ')}. Which town was the ${cold ? 'COLDEST' : 'WARMEST'}?`, ans, ts.filter(t => t !== ans),
        'On a number line, colder is farther LEFT. The more negative the number, the colder it is.',
        [`Order from coldest to warmest: ${[...v].sort((x, y) => x - y).map(N).join(', ')}.`, `The ${cold ? 'least' : 'greatest'} is ${N(v[i])}.`, `${ans} was the ${cold ? 'coldest' : 'warmest'}.`]); } },
    // 6 order of operations: the workshop count
    { lv:[1,2,3], f(R, l){ const E = R.pick(ELVES), a = R.int(3, 9), b = R.int(4, 12), c = R.int(2, 15), t = a * b + c;
      return Q(`${E} packs ${a} crates with ${b} toys each, then adds ${c} loose toys. The total is ${c} + ${a} × ${b}. How many toys is that?`, t,
        'Multiply before you add, even though the + comes first.',
        [`Multiply first: ${a} × ${b} = ${a * b}.`, `Then add: ${c} + ${a * b} = ${t}.`, `${E} has ${t} toys.`]); } },
    // 7 order of operations: gift-tag puzzles
    { lv:[1,2,3], f(R, l){ const f = R.int(0, l === 1 ? 1 : l === 2 ? 3 : 5); let txt, v, st;
      if (f === 0){ const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 9); txt = `${a} + ${b} × ${c}`; v = a + b * c; st = [`Multiply: ${b} × ${c} = ${b * c}.`, `Add: ${a} + ${b * c} = ${v}.`]; }
      else if (f === 1){ const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 6); txt = `(${a} + ${b}) × ${c}`; v = (a + b) * c; st = [`Parentheses: ${a} + ${b} = ${a + b}.`, `Multiply: ${a + b} × ${c} = ${v}.`]; }
      else if (f === 2){ const d = R.int(2, 6), q = R.int(2, 9), c = q * d, a = R.int(3, 9), b = R.int(2, 9); txt = `${a} × ${b} − ${c} ÷ ${d}`; v = a * b - q; if (v < 0) return null;
        st = [`Multiply: ${a} × ${b} = ${a * b}.`, `Divide: ${c} ÷ ${d} = ${q}.`, `Subtract: ${a * b} − ${q} = ${v}.`]; }
      else if (f === 3){ const s = R.int(2, 6), q = R.int(2, 5), m = R.int(2, 5), tot = s + q; const b = s * m; txt = `${b * tot} ÷ (${s} + ${q}) − ${m}`; v = b - m;
        st = [`Parentheses: ${s} + ${q} = ${tot}.`, `Divide: ${b * tot} ÷ ${tot} = ${b}.`, `Subtract: ${b} − ${m} = ${v}.`]; }
      else if (f === 4){ const a = R.int(2, 9), b = R.int(2, 5), c = R.int(2, 9); txt = `${pw(b, 2)} + ${a} × ${c}`; v = b * b + a * c; st = [`Exponent: ${pw(b, 2)} = ${b * b}.`, `Multiply: ${a} × ${c} = ${a * c}.`, `Add: ${b * b} + ${a * c} = ${v}.`]; }
      else { const a = R.int(2, 6), b = R.int(1, 5), c = R.int(2, 9); txt = `(${a} + ${b})${SUP[2]} − ${c} × 2`; v = (a + b) * (a + b) - c * 2; if (v < 0) return null; st = [`Parentheses: ${a} + ${b} = ${a + b}.`, `Exponent: ${pw(a + b, 2)} = ${(a + b) * (a + b)}.`, `Multiply: ${c} × 2 = ${c * 2}.`, `Subtract: ${(a + b) * (a + b)} − ${c * 2} = ${v}.`]; }
      return Q(`The secret number on Santa's gift tag is  ${txt}. What is the number?`, v, 'Order of operations: Parentheses, Exponents, Multiply & Divide (left to right), Add & Subtract (left to right).', [...st, `The number is ${v}.`]); } },
    // 8 order of operations: find the mistake
    { lv:[2,3], f(R, l){ const A = who(R), a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 9), right = a + b * c, wrong = (a + b) * c;
      return Q(`${A} says ${a} + ${b} × ${c} = ${wrong} on the holiday math puzzle. That is not right. What is the correct value?`, right,
        `${A} added first. Multiplication comes before addition.`, [`${A} did (${a} + ${b}) × ${c} = ${wrong}.`, `Multiply first: ${b} × ${c} = ${b * c}.`, `Then add: ${a} + ${b * c} = ${right}.`]); } },
    // 9 exponents: write repeated multiplication as a power (choice)
    { lv:[1,2,3], f(R, l){ const b = R.int(2, l === 1 ? 5 : 9), e = R.int(2, l === 1 ? 4 : 6), ans = pw(b, e);
      return C(`Each sleigh holds ${b} sacks, each sack holds ${b} boxes, and so on, ${e} levels deep: ${Array(e).fill(b).join(' × ')}. Which power shows this?`, ans,
        // a choice worth b^e (4² beside 2⁴, or 2 × 2 itself beside 2²) would be a second right answer
        [[pw(e, b), Math.pow(e, b)], [`${b} × ${e}`, b * e], [pw(b, e + 1), Math.pow(b, e + 1)], [pw(b, e - 1), Math.pow(b, e - 1)]].filter(x => x[1] !== Math.pow(b, e)).map(x => x[0]), 'Count how many times the same number is multiplied. That count is the exponent.',
        [`The number ${b} is multiplied ${e} times.`, `The base is ${b} and the exponent is ${e}.`, `So it is ${ans}.`]); } },
    // 10 exponents: evaluate (doubling ornaments)
    { lv:[1,2,3], f(R, l){ if (R.chance(.5)){ const d = R.int(2, l === 1 ? 5 : 8), v = Math.pow(2, d);
        return Q(`A magic tree starts with 1 ornament. Every night the number of ornaments doubles. After ${d} nights there are 2${SUP[d]} ornaments. How many is that?`, v,
          'Double 1 again and again: 2, 4, 8, ...', [`Keep doubling: ${Array.from({ length:d }, (_, i) => Math.pow(2, i + 1)).join(', ')}.`, `2${SUP[d]} = ${v}.`, `There are ${v} ornaments.`]); }
      const b = R.int(2, l === 1 ? 5 : 10), e = l === 1 ? 2 : R.int(2, 3), v = Math.pow(b, e);
      return Q(`What is ${pw(b, e)}? (Think of a box of ${b} rows, ${b} columns${e === 3 ? ` and ${b} layers` : ''} of chocolates.)`, v,
        `The exponent ${e} says to use ${b} as a factor ${e} times.${b * e === v ? '' : ` Do NOT multiply ${b} × ${e}.`}`, [`${pw(b, e)} = ${Array(e).fill(b).join(' × ')}.`, e === 3 ? `${b} × ${b} = ${b * b}, then ${b * b} × ${b} = ${v}.` : `${b} × ${b} = ${v}.`, `So ${pw(b, e)} = ${v}.`]); } },
    // 11 perfect squares: which number of cookies makes a square tray (choice)
    { lv:[1,2,3], f(R, l){ const s = R.int(3, l === 1 ? 8 : 15), sq = s * s, ds = [];
      for (const d of R.shuffle([-3, -2, -1, 1, 2, 3, 4, 5])){ const x = sq + d; if (Math.sqrt(x) % 1 && !ds.includes(x)) ds.push(x); if (ds.length === 3) break; }
      return C(`Which number of cookies can be arranged in a SQUARE array on a tray (the same number of rows and columns)?`, String(sq), ds,
        'A square array needs a perfect square: a number times itself.', [`${s} × ${s} = ${sq}, so ${sq} cookies make ${s} rows of ${s}.`, `${ds.join(', ')} are not perfect squares.`, `Answer: ${sq}.`]); } },
    // 12 square roots: cookies in each row of a square tray
    { lv:[1,2,3], f(R, l){ const s = R.int(3, l === 1 ? 9 : l === 2 ? 12 : 20), sq = s * s;
      return Q(`${who(R)} bakes ${sq} gingerbread cookies and sets them out in a perfect square, with the same number of rows and columns. How many cookies are in each row?`, s,
        `Find the number that times itself equals ${sq}.`, [`Think: ? × ? = ${sq}.`, `${s} × ${s} = ${sq}.`, `There are ${s} cookies in each row.`], l === 1 ? { model:{ type:'array', rows:s, cols:s } } : undefined); } },
    // 13 area of a square gift box top
    { lv:[1,2,3], f(R, l){ const s = R.int(4, l === 1 ? 10 : 25), a = s * s;
      if (l === 3 && R.chance(.5)) return Q(`The top of a square gift box has an area of ${a} square inches. How long is each side?`, s, `A square's area is side × side, or side². Find the side whose square is ${a}.`,
        [`side × side = ${a}.`, `${s} × ${s} = ${a}.`, `Each side is ${s} inches.`], { unit:'inches' });
      return Q(`The top of a square gift box is ${s} inches on each side. What is its area?`, a, `Area of a square = side² = side × side.`, [`${pw(s, 2)} = ${s} × ${s} = ${a}.`, `The area is ${a} square inches.`], { unit:'in²' }); } },
    // 14 ratio: part of a total
    { lv:[1,2,3], f(R, l){ const A = who(R), a = R.int(1, l === 1 ? 4 : 7), b = R.int(1, l === 1 ? 4 : 7); if (a === b || gcd(a, b) > 1) return null;
      const k = R.int(2, l === 1 ? 6 : 12), t = (a + b) * k, ask = R.chance(.5);
      return Q(`${A}'s cookie platter has sugar cookies and gingerbread cookies in a ratio of ${a} : ${b}. There are ${t} cookies in all. How many are ${ask ? 'sugar' : 'gingerbread'} cookies?`, (ask ? a : b) * k,
        'Add the parts of the ratio to find how many cookies are in one "batch" of the ratio.',
        [`One group of the ratio has ${a} + ${b} = ${a + b} cookies.`, `${t} ÷ ${a + b} = ${k} groups.`, `${ask ? 'Sugar' : 'Gingerbread'}: ${ask ? a : b} × ${k} = ${(ask ? a : b) * k}.`],
        { model:{ type:'table', head:['Sugar','Gingerbread','Total'], rows:[[a, b, a + b], ['?', '?', t]] } }); } },
    // 15 equivalent ratio: scale the cocoa recipe
    { lv:[1,2,3], f(R, l){ const c = R.int(2, 5), m = R.int(3, 8), k = R.int(2, l === 1 ? 4 : 9); if (gcd(c, m) > 1 && l === 1) return null;
      return Q(`${c} scoops of cocoa mix make ${m} mugs of hot cocoa. How many scoops are needed for ${m * k} mugs?`, c * k,
        'Find how many times bigger the new batch is. Multiply both parts of the ratio by that number.',
        [`${m * k} mugs ÷ ${m} mugs = ${k} times as many.`, `${c} × ${k} = ${c * k} scoops.`, `${c * k} scoops make ${m * k} mugs.`],
        { model:{ type:'table', head:['Scoops','Mugs'], rows:[[c, m], ['?', m * k]] } }); } },
    // 16 unit rate: sleigh speed
    { lv:[1,2,3], f(R, l){ const r = R.int(l === 1 ? 2 : 12, l === 1 ? 9 : 90) * (l === 3 ? 10 : 5), h = R.int(2, l === 1 ? 5 : 9), d = r * h;
      return Q(`Santa's sleigh flies ${N(d)} miles in ${h} hours at a steady speed. How many miles per hour is that?`, r,
        'A unit rate is the amount for ONE hour. Divide the miles by the hours.', [`${N(d)} ÷ ${h} = ${N(r)}.`, `The sleigh flies ${N(r)} miles per hour.`], { unit:'mph' }); } },
    // 17 distance = rate × time
    { lv:[2,3], f(R, l){ const r = R.int(20, l === 2 ? 60 : 150) * 5, t = R.int(2, l === 2 ? 6 : 12), d = r * t;
      return Q(`The reindeer pull the sleigh at ${N(r)} miles per hour. How far do they go in ${t} hours?`, d,
        'Distance = rate × time.', [`${N(r)} miles each hour for ${t} hours.`, `${N(r)} × ${t} = ${N(d)}.`, `They go ${N(d)} miles.`], { unit:'miles' }); } },
    // 18 unit price
    { lv:[1,2,3], f(R, l){ const n = R.int(2, l === 1 ? 5 : 12), c = l === 1 ? R.int(1, 9) * 50 : R.int(l === 2 ? 25 : 101, l === 2 ? 300 : 899), p = c / 100, tot = n * c / 100;
      const it = R.pick([['candy canes','candy cane'],['ornaments','ornament'],['gift tags','gift tag'],['jingle bells','jingle bell'],['mini wreaths','mini wreath']]);
      return Q(`${n} ${it[0]} cost ${D(tot)}. What is the price of ONE ${it[1]}, in dollars?`, p,
        'Unit price = total cost ÷ number of items.', [`${D(tot)} ÷ ${n} = ${D(p)}.`, `One ${it[1]} costs ${D(p)}${enter(p)}.`], { unit:'$' }); } },
    // 19 the better buy (choice)
    { lv:[1,2,3], f(R, l){ const it = R.pick(['rolls of wrapping paper','boxes of cocoa','bags of candy','packs of lights']), n1 = R.int(2, 6), n2 = R.int(2, 6); if (n1 === n2) return null;
      const u1 = R.int(l === 1 ? 2 : 3, l === 1 ? 9 : 12) * (l === 1 ? 100 : 25), u2 = u1 + R.pick([-1, 1]) * R.int(1, 4) * (l === 1 ? 100 : 25); if (u2 <= 0) return null;
      const [s1, s2] = R.shuffle(['Snowy Mart','North Shop','Elf Outlet','Pine Market']).slice(0, 2), ans = u1 < u2 ? s1 : s2;
      return C(`${s1} sells ${n1} ${it} for ${D(n1 * u1 / 100)}. ${s2} sells ${n2} ${it} for ${D(n2 * u2 / 100)}. Which store has the lower price for ONE?`, ans,
        [ans === s1 ? s2 : s1, 'They cost the same'], 'Find the unit price at each store: total ÷ number of items. Then compare.',
        [`${s1}: ${D(n1 * u1 / 100)} ÷ ${n1} = ${D(u1 / 100)} each.`, `${s2}: ${D(n2 * u2 / 100)} ÷ ${n2} = ${D(u2 / 100)} each.`, `${ans} is the better buy.`]); } },
    // 20 holiday sale: sale price
    { lv:[1,2,3], f(R, l){ const g = R.pick(['sled','toy robot','board game','sweater','pair of skates','telescope']), pc = R.pick(l === 1 ? [10, 50, 25] : [10, 20, 25, 30, 40, 15, 75]);
      const price = l === 1 ? R.int(2, 10) * 20 : R.int(6, l === 2 ? 40 : 90) * 4, off = price * pc / 100, sale = price - off;
      return Q(`A ${g} costs $${price}. At the holiday sale it is ${pc}% off. What is the sale price?`, sale,
        `Find ${pc}% of $${price} (the discount), then subtract it from the price.`,
        [`${pc}% = ${pc / 100}.`, `Discount: ${pc / 100} × ${price} = ${D(off)}.`, `Sale price: $${price} − ${D(off)} = ${D(sale)}${enter(sale)}.`], { unit:'$' }); } },
    // 21 percent off: how much is saved
    { lv:[2,3], f(R, l){ const was = R.int(4, 20) * 5, pc = R.pick([10, 20, 25, 40, 50]), save = was * pc / 100, now = was - save;
      if (l === 3) return Q(`Holiday lights were $${was}. Now they are ${D(now)}. What percent off is that?`, pc,
        'Find the amount saved, then write it as a part of the ORIGINAL price, out of 100.',
        [`Saved: $${was} − ${D(now)} = ${D(save)}.`, `${D(save)} ÷ $${was} = ${save / was}.`, `${save / was} = ${pc}%.`], { unit:'%' });
      return Q(`A box of holiday lights costs $${was}. It is ${pc}% off. How many dollars do you save?`, save,
        `Find ${pc}% of $${was}.`, [`${pc}% = ${pc / 100}.`, `${pc / 100} × ${was} = ${N(save)}.`, `You save ${D(save)}${enter(save)}.`], { unit:'$' }); } },
    // 22 percent of a set
    { lv:[1,2,3], f(R, l){ const pc = R.pick(l === 1 ? [10, 50, 25] : [10, 20, 25, 30, 40, 60, 75, 80]), n = R.int(2, l === 1 ? 10 : 20) * 20, a = n * pc / 100;
      const col = R.pick(['blue','red','gold','green','white']);
      return Q(`A string of holiday lights has ${n} bulbs. ${pc}% of the bulbs are ${col}. How many bulbs are ${col}?`, a,
        `${pc}% means ${pc} out of every 100. Multiply ${n} by ${pc / 100}.`, [`${pc}% = ${pc / 100}.`, `${pc / 100} × ${n} = ${a}.`, `${a} bulbs are ${col}.`]); } },
    // 23 advent calendar percent
    { lv:[1,2,3], f(R, l){ const opts = l === 1 ? [[24, 6], [24, 12], [24, 18], [20, 10], [20, 5]] : [[24, 6], [24, 12], [24, 18], [24, 3], [24, 21], [20, 4], [20, 7], [25, 9], [25, 14], [10, 3], [50, 17]];
      const [t, o] = R.pick(opts), pc = clean(o / t * 100);
      return Q(`An advent calendar has ${t} doors. ${who(R)} has opened ${o} of them. What percent of the doors are open?`, pc,
        'Write the part over the whole as a fraction, then change it to a decimal and then a percent.',
        [`Open part: ${o}/${t}${frac(o, t) !== `${o}/${t}` ? ` = ${frac(o, t)}` : ''}.`, `${o} ÷ ${t} = ${N(o / t)}.`, `${N(o / t)} = ${N(pc)}%.`], { unit:'%' }); } },
    // 24 multi-step money with change
    { lv:[1,2,3], f(R, l){ const A = who(R), k1 = R.int(2, l === 1 ? 3 : 5), p1 = l === 1 ? R.int(2, 9) * 100 : R.int(150, 1299), k2 = R.int(1, 3), p2 = l === 1 ? R.int(1, 5) * 50 : R.int(99, 599);
      const t = k1 * p1 + k2 * p2, bill = Math.ceil((t + 1) / 1000) * 1000 + (l === 3 ? 1000 : 0), ch = bill - t;
      return Q(`${A} buys ${k1} gifts for ${D(p1 / 100)} each and ${k2} ${k2 === 1 ? 'roll' : 'rolls'} of wrapping paper for ${D(p2 / 100)} each. ${A} pays with $${bill / 100}. How much change does ${A} get?`, ch / 100,
        'Step 1: find the cost of each kind of item. Step 2: add. Step 3: subtract from the money paid.',
        [`Gifts: ${k1} × ${D(p1 / 100)} = ${D(k1 * p1 / 100)}.`, `Paper: ${k2} × ${D(p2 / 100)} = ${D(k2 * p2 / 100)}.`, `Total: ${D(k1 * p1 / 100)} + ${D(k2 * p2 / 100)} = ${D(t / 100)}.`, `Change: $${bill / 100} − ${D(t / 100)} = ${D(ch / 100)}${enter(ch / 100)}.`], { unit:'$' }); } },
    // 25 decimals: ribbon lengths
    { lv:[1,2,3], f(R, l){ const A = who(R), a = R.int(11, l === 1 ? 49 : 499) / (l === 1 ? 10 : 100), b = R.int(11, l === 1 ? 49 : 399) / (l === 1 ? 10 : 100), mtr = x => x === 1 ? 'meter' : 'meters';
      if (R.chance(.5) && a !== b){ const big = Math.max(a, b), sm = Math.min(a, b), d = clean(big - sm);
        return Q(`${A} has a red ribbon ${N(big)} ${mtr(big)} long and a green ribbon ${N(sm)} ${mtr(sm)} long. How much longer is the red ribbon?`, d,
          'Line up the decimal points and subtract.', [`${N(big)} − ${N(sm)} = ${N(d)}.`, `The red ribbon is ${N(d)} ${mtr(d)} longer.`], { unit:'meters' }); }
      const s = clean(a + b);
      return Q(`${A} uses ${N(a)} ${mtr(a)} of ribbon on one present and ${N(b)} ${mtr(b)} on another. How many meters of ribbon is that in all?`, s,
        'Line up the decimal points and add.', [`${N(a)} + ${N(b)} = ${N(s)}.`, `That is ${N(s)} meters of ribbon.`], { unit:'meters' }); } },
    // 26 decimals: price of several cups of cocoa
    { lv:[1,2,3], f(R, l){ const c = l === 1 ? R.pick([125, 150, 175, 250, 225]) : R.int(105, 399), n = R.int(2, l === 1 ? 6 : 12), t = c * n;
      return Q(`Hot cocoa costs ${D(c / 100)} a cup at the holiday market. ${who(R)} buys ${n} cups for the family. What is the total cost?`, t / 100,
        'Multiply the price of one cup by the number of cups.', [`${D(c / 100)} × ${n}: think ${c}¢ × ${n} = ${N(t)}¢.`, `${N(t)}¢ = ${D(t / 100)}.`, `The total is ${D(t / 100)}${enter(t / 100)}.`], { unit:'$' }); } },
    // 27 fraction of a whole number
    { lv:[1,2,3], f(R, l){ const d = R.pick([3, 4, 5, 6, 8, 10, 12]), n = R.int(1, d - 1), k = R.int(2, l === 1 ? 6 : 15), t = d * k, a = n * k;
      if (gcd(n, d) > 1 && l === 1) return null;
      return Q(`Santa's list has ${t} names. ${n}/${d} of them are marked "nice" in gold ink. How many names are in gold ink?`, a,
        `Find 1/${d} of ${t} first, then multiply by ${n}.`, [`1/${d} of ${t}: ${t} ÷ ${d} = ${k}.`, `${n}/${d} of ${t}: ${n} × ${k} = ${a}.`, `${a} names are in gold ink.`]); } },
    // 28 multiply fractions: part of a recipe (choice)
    { lv:[2,3], f(R, l){ const a = R.int(1, 3), b = R.pick([2, 3, 4]), c = R.int(1, 4), d = R.pick([3, 4, 5, 8]); if (a >= b || c >= d) return null;
      const ans = frac(a * c, b * d), v = a * c / (b * d), val = t => { const [p, q] = t.split('/').map(Number); return q ? p / q : p; };
      // a wrong choice never has the key's value (2/10 beside 1/5 is the same amount), and no two have the same value
      const ds = [`${a * c}/${b * d}`, `${a + c}/${b + d}`, frac(a * d, b * c), frac(a * c, b + d), `${a * c}/${b}`].filter((t, i, L) => Math.abs(val(t) - v) > 1e-9 && L.findIndex(u => Math.abs(val(u) - val(t)) < 1e-9) === i);
      return C(`A gingerbread recipe uses ${c}/${d} cup of molasses. ${who(R)} makes ${a}/${b} of the recipe. How much molasses is that, in cups?`, ans,
        ds,
        'To find a fraction OF a fraction, multiply: top × top and bottom × bottom. Then simplify.',
        [`${a}/${b} × ${c}/${d} = ${a * c}/${b * d}.`, ans !== `${a * c}/${b * d}` ? `Simplify: ${a * c}/${b * d} = ${ans}.` : `${ans} is already in simplest form.`, `That is ${ans} cup.`]); } },
    // 29 divide by a fraction: scoops
    { lv:[2,3], f(R, l){ const d = R.pick([2, 3, 4]), c = R.int(2, l === 2 ? 6 : 12), a = c * d;
      return Q(`An elf scoops sugar with a 1/${d}-cup scoop. How many scoops does it take to fill ${c} cups?`, a,
        `How many 1/${d}s fit in ${c}? Each cup holds ${d} of them.`, [`One cup = ${d} scoops of 1/${d} cup.`, `${c} ÷ 1/${d} = ${c} × ${d} = ${a}.`, `It takes ${a} scoops.`]); } },
    // 30 triangle area: gingerbread roof
    { lv:[2,3], f(R, l){ const b = R.int(2, l === 2 ? 8 : 15) * 2, h = R.int(3, l === 2 ? 10 : 20), a = b * h / 2;
      return Q(`The front of a gingerbread house roof is a triangle with a base of ${b} cm and a height of ${h} cm. What is its area?`, a,
        'Area of a triangle = 1/2 × base × height.', [`base × height = ${b} × ${h} = ${b * h}.`, `Half of that: ${b * h} ÷ 2 = ${a}.`, `The area is ${a} cm².`], { unit:'cm²' }); } },
    // 31 wrapping paper: perimeter, area, or area left
    { lv:[1,2,3], f(R, l){ const w = R.int(4, l === 1 ? 12 : 30), h = R.int(3, l === 1 ? 10 : 24), A = who(R);
      if (l === 1 || (l === 2 && R.chance(.5))) return Q(`${A} has a sheet of wrapping paper ${w} inches by ${h} inches. What is its area?`, w * h,
        'Area of a rectangle = length × width.', [`${w} × ${h} = ${w * h}.`, `The area is ${w * h} square inches.`], { unit:'in²', model:{ type:'rect', w, h, unit:'in' } });
      if (l === 2) return Q(`${A} puts tinsel along all four edges of ${aan(w)} ${w}-inch by ${h}-inch holiday card. How many inches of tinsel is that?`, 2 * (w + h),
        'Perimeter = 2 × (length + width).', [`${w} + ${h} = ${w + h}.`, `2 × ${w + h} = ${2 * (w + h)}.`, `That is ${2 * (w + h)} inches.`], { unit:'inches' });
      const s = R.int(2, Math.min(w, h) - 1), left = w * h - s * s;
      return Q(`${A} cuts ${aan(s)} ${s}-inch by ${s}-inch square out of ${aan(w)} ${w}-inch by ${h}-inch sheet of wrapping paper. How many square inches of paper are left?`, left,
        'Find the area of the whole sheet, then subtract the area of the square cut out.', [`Sheet: ${w} × ${h} = ${w * h}.`, `Square: ${pw(s, 2)} = ${s * s}.`, `${w * h} − ${s * s} = ${left} square inches.`], { unit:'in²' }); } },
    // 32 write the expression (choice)
    { lv:[1,2,3], f(R, l){ const n = R.int(5, 40), k = R.int(2, 9), v = R.int(0, l === 1 ? 1 : 3);
      // each story says which number the expression is for
      const S = [[`There are ${n} elves in the workshop. Then x more elves arrive.`, 'how many elves there are now', `${n} + x`, [`${n}x`, `x − ${n}`, `${n} − x`]],
        [`There were ${n} cookies. The elves ate x of them.`, 'how many cookies are left', `${n} − x`, [`x − ${n}`, `${n} + x`, `${n}x`]],
        [`Each sleigh needs ${k} reindeer. There are s sleighs.`, 'how many reindeer are needed', `${k}s`, [`${k} + s`, `s ÷ ${k}`, `s − ${k}`]],
        [`c candy canes are shared equally among ${k} stockings.`, 'how many go in each stocking', `c ÷ ${k}`, [`${k} ÷ c`, `${k}c`, `c − ${k}`]]][v];
      return C(`${S[0]} Which expression shows ${S[1]}?`, S[2], S[3],
        'Decide the operation: more → add, ate/took → subtract, each/groups of → multiply, shared equally → divide.',
        [v === 0 ? 'More elves arrive, so add x to the elves already there.' : v === 1 ? 'Eating takes cookies away, so subtract x from the cookies there were.' : v === 2 ? `Each sleigh needs ${k}, so multiply the number of sleighs by ${k}.` : `Sharing equally means divide by ${k}.`, `The expression is ${S[2]}.`]); } },
    // 33 evaluate an expression
    { lv:[1,2,3], f(R, l){ const p = R.int(3, 12), t = R.int(2, l === 1 ? 9 : 25), f = l === 1 ? 0 : R.int(2, 15), v = p * t + f;
      return Q(`An elf earns cookies by the formula ${p}t${f ? ' + ' + f : ''}, where t is the number of toys built. How many cookies for t = ${t}?`, v,
        'Replace t with the number, then use the order of operations.', [`${p} × ${t}${f ? ' + ' + f : ''}`, f ? `= ${p * t} + ${f} = ${v}` : `= ${v}`, `The elf earns ${v} cookies.`]); } },
    // 34 one-step equations
    { lv:[1,2,3], f(R, l){ const v = R.int(0, l === 1 ? 1 : 3), A = who(R);
      if (v === 0){ const a = R.int(5, 40), x = R.int(3, 30), t = a + x;
        return Q(`There were ${a} elves. Then x more elves arrived, and now there are ${t}. Solve ${a} + x = ${t}.`, x, `Undo adding ${a}: subtract ${a} from both sides.`,
          [`${a} + x = ${t}.`, `x = ${t} − ${a}.`, `x = ${x}.`]); }
      if (v === 1){ const k = R.int(3, 12), x = R.int(2, 12), t = k * x;
        return Q(`Each elf wraps ${k} gifts. Together the elves wrap ${t} gifts. Solve ${k}e = ${t} to find how many elves (e) there are.`, x, `Undo multiplying by ${k}: divide both sides by ${k}.`,
          [`${k}e = ${t}.`, `e = ${t} ÷ ${k}.`, `e = ${x}.`]); }
      if (v === 2){ const s = R.int(3, 30), t = R.int(2, 40), x = s + t;
        return Q(`${A} had m dollars, spent $${s} on gifts and has $${t} left. Solve m − ${s} = ${t}.`, x, `Undo subtracting ${s}: add ${s} to both sides.`,
          [`m − ${s} = ${t}.`, `m = ${t} + ${s}.`, `m = ${x}.`], { unit:'$' }); }
      const k = R.int(2, 6), x = R.int(2, 12) * k, q = x / k;
      return Q(`${A} splits n candy canes into ${k} equal stockings and puts ${q} in each one. Solve n ÷ ${k} = ${q}.`, x, `Undo dividing by ${k}: multiply both sides by ${k}.`,
        [`n ÷ ${k} = ${q}.`, `n = ${q} × ${k}.`, `n = ${x}.`]); } },
    // 35 the mean: candy in stockings
    { lv:[1,2,3], f(R, l){ const n = R.int(3, l === 1 ? 4 : 6), m = R.int(5, l === 1 ? 12 : 30), v = [];
      for (let i = 0; i < n - 1; i++) v.push(R.int(Math.max(1, m - 6), m + 6)); const last = n * m - v.reduce((s, x) => s + x, 0);
      if (last < 1) return null; v.push(last); const vs = R.shuffle(v), names = R.shuffle(NAMES).slice(0, n), sm = n * m;
      return Q(`The table shows how many candies are in each stocking. What is the mean (average) number of candies per stocking?`, m,
        'Add all the candies, then divide by the number of stockings.', [`Add: ${vs.join(' + ')} = ${sm}.`, `There are ${n} stockings.`, `${sm} ÷ ${n} = ${m}.`, `The mean is ${m} candies.`],
        { model:{ type:'table', head:['Stocking','Candies'], rows:vs.map((x, i) => [names[i], x]) } }); } },
    // 36 integers: snowball game score
    { lv:[2,3], f(R, l){ const A = who(R), s = R.int(-5, 10), g = R.int(2, 12), lo = R.int(5, 20), e = s + g - lo;
      return Q(`In a snowball game, ${A}'s score is ${N(s)}. ${A} gains ${g} points for a hit, then loses ${lo} points for getting hit. What is ${A}'s score now?`, e,
        'Gaining points adds. Losing points subtracts.', [`${P(s)} + ${g} = ${N(s + g)}.`, `${N(s + g)} − ${lo} = ${N(e)}.`, `${A}'s score is ${N(e)}.`]); } }
  ];

  M['g5.xmas'] = { name:'Holiday math', unit:'xmas', gen(R, lvl){ return run(R, lvl, XMAS5); } };
})();
