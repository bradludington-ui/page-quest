// Page Quest math: grade 3 HOLIDAY practice (December). Christmas-themed word problems that use only grade 3 skills:
// multiplication & division facts within 100, fractions (denominators 2, 3, 4, 5, 6, 8, 10), add & subtract within 1,000,
// two-step problems, elapsed time, money, perimeter & area, rounding.
// Every answer, hint and step is worked out from the numbers drawn here. A type maker may return null to be drawn again.
(function(){
  const M = window.MathSkills = window.MathSkills || {};

  // ---------- helpers ----------
  const NAMES = ['Ava','Ben','Mia','Max','Holly','Ivy','Jo','Kip','Nell','Gus','Tess','Finn','Rosa','Eli','June','Noel','Zed','Lu','Pip','Cora'];
  const ELVES = ['Elf Pip','Elf Twig','Elf Bram','Elf Juniper','Elf Sprig','Elf Tinsel','Elf Pine','Elf Clove'];
  const who = R => R.pick(NAMES);
  function two(R){ const a = R.pick(NAMES); let b = R.pick(NAMES); while (b === a) b = R.pick(NAMES); return [a, b]; }
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  const pl = (n, one, many) => n === 1 ? one : (many || one + 's');
  // answer first, then up to 3 unique distractors (never equal to the answer)
  function choices(ans, ds){
    const out = [String(ans)];
    for (const d of ds){ const s = String(d); if (!s || out.includes(s) || /NaN|undefined|Infinity|^-/.test(s)) continue; out.push(s); if (out.length === 4) break; }
    return out;
  }
  const dol = c => '$' + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0');
  // a time given as minutes after noon (60 = 1:00 p.m.)
  // it ends in a period, so a sentence that ends with a time takes no second one ("ends at 4:00 p.m.." was a question)
  const pm = t => { const h = Math.floor(t / 60) % 12 || 12, m = t % 60; return `${h}:${String(m).padStart(2, '0')} p.m.`; };
  // add two numbers by place: hundreds, tens, ones
  function addPlaces(a, b){
    const h = Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100, t = Math.floor(a % 100 / 10) * 10 + Math.floor(b % 100 / 10) * 10, o = a % 10 + b % 10;
    return [`Add the hundreds: ${Math.floor(a / 100) * 100} + ${Math.floor(b / 100) * 100} = ${h}.`, `Add the tens: ${Math.floor(a % 100 / 10) * 10} + ${Math.floor(b % 100 / 10) * 10} = ${t}.`,
      `Add the ones: ${a % 10} + ${b % 10} = ${o}.`, `Put it together: ${h} + ${t} + ${o} = ${fmt(a + b)}.`];
  }
  const roundTo = (n, p) => Math.floor((n + p / 2) / p) * p;
  // try a random type allowed at this level until one returns a problem
  function run(R, lvl, T){ const ok = T.filter(t => t.lv.includes(lvl)); for (let g = 0; g < 60; g++){ const p = R.pick(ok).f(R, lvl); if (p) return p; } return ok[0].f(R, lvl); }
  const DENS = [2, 3, 4, 5, 6, 8, 10];
  const GIFTS = ['a toy train','a puzzle','a teddy bear','a board game','a jump rope','a kite','a paint set','a yo-yo','a book','a snow globe'];
  const TOWNS = ['Pine Hollow','Snowbury','Frostfield','Maple Bend','Holly Hill','Cedar Lake'];

  const XMAS3 = [
    // 1 cookies on a tray (array)
    { lv:[1,2,3], f(R, l){ const A = who(R), r = R.int(2, l === 1 ? 5 : l === 2 ? 7 : 10), c = R.int(2, l === 1 ? 5 : l === 2 ? 8 : 10), t = r * c;
      return { q:`${A} bakes sugar cookies. The tray has ${r} rows with ${c} cookies in each row. How many cookies are on the tray?`, kind:'num', a:t, model:{ type:'array', rows:r, cols:c },
        hint:'Equal rows make an array. Multiply the number of rows by the number in each row.',
        steps:[`There are ${r} rows of ${c} cookies.`, `${r} × ${c} = ${t}.`, `There are ${t} cookies on the tray.`] }; } },
    // 2 boxes of ornaments (equal groups)
    { lv:[1,2,3], f(R, l){ const A = who(R), g = R.int(2, l === 1 ? 5 : 8), e = R.int(2, l === 1 ? 5 : l === 2 ? 8 : 10), t = g * e;
      return { q:`${A} has ${g} boxes of ornaments. Each box has ${e} ornaments. How many ornaments does ${A} have?`, kind:'num', a:t, model:l < 3 ? { type:'groups', groups:g, each:e } : undefined,
        hint:`${g} equal groups of ${e}. Multiply, or skip count by ${e}s.`,
        steps:[`${g} boxes with ${e} in each box.`, `${g} × ${e} = ${t}.`, `${A} has ${t} ornaments.`] }; } },
    // 3 share candy canes (partitive division)
    { lv:[1,2,3], f(R, l){ const A = who(R), p = R.int(2, l === 1 ? 5 : 9), e = R.int(2, l === 1 ? 5 : 10), t = p * e;
      // "to share equally with p friends" could include the sharer (t ÷ (p + 1)); giving them all away has one reading
      return { q:`${A} gives ${t} candy canes to ${p} friends, the same number to each friend. How many candy canes does each friend get?`, kind:'num', a:e,
        hint:`Share ${t} into ${p} equal groups. Think: ${p} × ? = ${t}.`,
        steps:[`Divide: ${t} ÷ ${p} = ${e}.`, `Check: ${p} × ${e} = ${t}.`, `Each friend gets ${e} candy canes.`] }; } },
    // 4 elves pack toys into bags (how many groups)
    { lv:[1,2,3], f(R, l){ const E = R.pick(ELVES), b = R.int(2, l === 1 ? 5 : 10), n = R.int(2, l === 1 ? 6 : 10), t = b * n;
      return { q:`${E} packs ${t} toys into bags. Each bag holds ${b} toys. How many bags does ${E} fill?`, kind:'num', a:n,
        hint:`How many groups of ${b} are in ${t}? Think: ? × ${b} = ${t}.`,
        steps:[`Divide: ${t} ÷ ${b} = ${n}.`, `Check: ${n} × ${b} = ${t}.`, `${E} fills ${n} bags.`] }; } },
    // 5 fraction of a set of cookies
    { lv:[1,2,3], f(R, l){ const A = who(R), d = R.pick(l === 1 ? [2, 3, 4] : DENS), k = R.int(l === 1 ? 1 : 2, l === 3 ? 6 : 4), n = d * k, top = l === 1 ? 1 : R.int(1, d - 1), a = top * k;
      const kind = R.pick(['frosted','sprinkled','chocolate chip','star-shaped']);
      return { q:`${A} has ${n} cookies. ${top}/${d} of them are ${kind}. How many cookies are ${kind}?`, kind:'num', a,
        hint:`The bottom number, ${d}, tells how many equal groups to make. The top number, ${top}, tells how many groups to count.`,
        steps:[`Split ${n} cookies into ${d} equal groups: ${n} ÷ ${d} = ${k} in each group.`, top === 1 ? `1/${d} is 1 group, so ${k} ${pl(k, 'cookie')}.` : `${top}/${d} is ${top} groups: ${top} × ${k} = ${a}.`, `${a} ${pl(a, 'cookie is', 'cookies are')} ${kind}.`] }; } },
    // 6 fraction of a gingerbread bar that is iced (drawing)
    { lv:[1,2,3], f(R, l){ const d = R.pick(l === 1 ? [2, 3, 4, 6] : DENS), s = R.int(1, d - 1), ans = `${s}/${d}`;
      return { q:`A gingerbread bar is cut into ${d} equal pieces. The shaded pieces have icing. What fraction of the bar has icing?`, kind:'choice', a:ans,
        choices:choices(ans, [`${d}/${s}`, `${d - s}/${d}`, `${s}/${d - s}`, `${s}/${d + 1}`]), model:{ type:'fraction', parts:d, shaded:s },
        hint:'The bottom number is how many equal pieces in all. The top number is how many are shaded.',
        steps:[`There are ${d} equal pieces in all, so the bottom number is ${d}.`, `${s} ${pl(s, 'piece is', 'pieces are')} shaded, so the top number is ${s}.`, `The fraction with icing is ${ans}.`] }; } },
    // 7 who ate more pie (compare fractions)
    { lv:[1,2,3], f(R, l){ const [A, B] = two(R); let a, b, da, db, why;
      if (l === 1 || (l === 3 && R.chance(.4))){ da = db = R.pick(DENS.filter(x => x > 2)); [a, b] = [R.int(1, da - 1), R.int(1, da - 1)]; if (a === b) return null;
        why = [`Both pies are cut into ${da} equal pieces, so the pieces are the same size.`, `${a > b ? A : B} ate ${Math.max(a, b)} pieces, which is more than ${Math.min(a, b)} ${pl(Math.min(a, b), 'piece')}.`]; }
      else { a = b = R.int(1, 3); [da, db] = [R.pick(DENS), R.pick(DENS)]; if (da === db || a >= Math.min(da, db)) return null;
        why = [`Both ate ${a} ${pl(a, 'piece')}, so compare the size of the pieces.`, `A pie cut into ${Math.min(da, db)} pieces has bigger pieces than one cut into ${Math.max(da, db)} pieces.`]; }
      const fa = a / da, fb = b / db, ans = fa > fb ? A : B;
      return { q:`${A} ate ${a}/${da} of an apple pie. ${B} ate ${b}/${db} of a same-size pumpkin pie. Who ate more pie?`, kind:'choice', a:ans, choices:[A, B, 'They ate the same amount'],
        hint:da === db ? 'Same bottom numbers: the bigger top number is more.' : 'Same top numbers: the smaller bottom number means bigger pieces.',
        steps:[...why, `${ans} ate more pie.`] }; } },
    // 8 fraction of a pie left
    { lv:[1,2,3], f(R, l){ const A = who(R), d = R.pick(l === 1 ? [4, 6, 8] : [3, 4, 5, 6, 8, 10]), e = R.int(1, d - 1), left = d - e, ans = `${left}/${d}`;
      return { q:`A holiday pie is cut into ${d} equal slices. ${A}'s family eats ${e} ${pl(e, 'slice')}. The shaded slices are left. What fraction of the pie is left?`, kind:'choice', a:ans,
        choices:choices(ans, [`${e}/${d}`, `${d}/${left}`, `${left}/${e}`, `${left}/${d + e}`]), model:{ type:'fraction', shape:'circle', parts:d, shaded:left },
        hint:'Find how many slices are left. Put that over the number of slices in the whole pie.',
        steps:[`The pie has ${d} slices in all.`, `${d} − ${e} = ${left} ${pl(left, 'slice')} left.`, `The fraction left is ${ans}.`] }; } },
    // 9 lights on the house (add within 1,000)
    { lv:[1,2,3], f(R, l){ const A = who(R), a = R.int(l === 1 ? 110 : 125, l === 3 ? 580 : 450), b = R.int(l === 1 ? 100 : 115, l === 3 ? 410 : 400), s = a + b;
      if (l === 1 && (a % 10 + b % 10 > 9)) return null;
      return { q:`${A}'s family puts ${a} lights on the front of the house and ${b} lights on the roof. How many lights is that in all?`, kind:'num', a:s,
        hint:'"In all" means add. Add the hundreds, then the tens, then the ones.', steps:[...addPlaces(a, b), `That is ${fmt(s)} lights.`] }; } },
    // 10 elves' toy workshop (subtract within 1,000)
    { lv:[1,2,3], f(R, l){ const E = R.pick(ELVES), a = R.int(l === 1 ? 300 : 400, 999), b = R.int(100, a - 50), c = a - b;
      return { q:`${E}'s workshop made ${a} toys. The sleigh took ${b} of them. How many toys are still in the workshop?`, kind:'num', a:c,
        hint:'Take away the toys that left. Subtract, and regroup if you need to.',
        steps:[`Subtract: ${a} − ${b} = ${c}.`, `Check by adding back: ${c} + ${b} = ${a}.`, `${c} toys are still in the workshop.`] }; } },
    // 11 two-step: trays of cookies, some eaten
    { lv:[2,3], f(R, l){ const A = who(R), t = R.int(2, l === 2 ? 5 : 9), c = R.int(4, l === 2 ? 6 : 10), all = t * c, e = R.int(2, Math.min(15, all - 2)), left = all - e;
      return { q:`${A} bakes ${t} trays of cookies with ${c} cookies on each tray. The family eats ${e} cookies. How many cookies are left?`, kind:'num', a:left,
        hint:'Step 1: multiply to find how many were baked. Step 2: subtract the cookies that were eaten.',
        steps:[`Baked: ${t} × ${c} = ${all} cookies.`, `Left: ${all} − ${e} = ${left}.`, `${left} cookies are left.`] }; } },
    // 12 two-step: holiday shopping with whole dollars
    { lv:[2,3], f(R, l){ const A = who(R), k = R.int(2, l === 2 ? 4 : 6), p = R.int(3, l === 2 ? 9 : 12), cost = k * p, have = cost + R.int(2, 30); // at least $2 left: the answer line read "1 dollars"
      return { q:`${A} has $${have}. ${A} buys ${k} gifts that cost $${p} each. How much money does ${A} have left?`, kind:'num', a:have - cost, unit:'dollars',
        hint:'Step 1: multiply to find the cost of all the gifts. Step 2: subtract that from the money.',
        steps:[`Cost of the gifts: ${k} × $${p} = $${cost}.`, `Money left: $${have} − $${cost} = $${have - cost}.`, `${A} has $${have - cost} left.`] }; } },
    // 13 elapsed time of the holiday party
    { lv:[1,2,3], f(R, l){ const A = who(R); let s, d;
      if (l === 1){ s = R.int(1, 5) * 60 + R.pick([0, 0, 30]); d = R.int(1, 3) * 60; }
      else if (l === 2){ s = R.int(1, 7) * 60 + R.int(0, 6) * 5; d = R.int(3, 11) * 5; if ((s % 60) + d >= 60) return null; }
      else { s = R.int(1, 6) * 60 + R.int(1, 11) * 5; d = R.int(5, 23) * 5; if ((s % 60) + d < 60) return null; }
      const e = s + d, hrs = l === 1, a = hrs ? d / 60 : d;
      const st = hrs ? [`Count the hours from ${pm(s)}: ${[...Array(d / 60)].map((_, i) => pm(s + (i + 1) * 60)).join(', ')}`, `That is ${d / 60} ${pl(d / 60, 'hour')}.`]
        : l === 2 ? [`Both times are in the same hour, so subtract the minutes: ${e % 60} − ${s % 60} = ${d}.`, `The party lasts ${d} minutes.`]
        : (() => { const nh = s - s % 60 + 60, a1 = 60 - s % 60, b1 = e - nh, bh = Math.floor(b1 / 60), bm = b1 % 60;
            // a party that ends on the hour has no second part ("From 2:00 p.m. to 2:00 p.m. is 0 minutes." was a step)
            if (b1 === 0) return [`From ${pm(s)} to ${pm(e)} is ${a1} minutes.`, `The party lasts ${d} minutes.`];
            return [`From ${pm(s)} to ${pm(nh)} is ${a1} minutes.`, `From ${pm(nh)} to ${pm(e)} is ${bh ? `1 hour${bm ? ` and ${bm} minutes` : ''} = ${b1} minutes` : `${b1} minutes`}.`, `${a1} + ${b1} = ${d} minutes.`]; })();
      // the unit stays plural: it is shown beside the box before the child answers, and "hour" gave the answer away
      return { q:`${A}'s holiday party starts at ${pm(s)} and ends at ${pm(e)} How many ${hrs ? 'hours' : 'minutes'} long is the party?`, kind:'num', a, unit:hrs ? 'hours' : 'minutes',
        hint:hrs ? 'Count on by hours from the start time to the end time.' : 'Count on from the start time. Jump to the next hour first if you can.', steps:st }; } },
    // 14 what time does it end (choice)
    { lv:[1,2,3], f(R, l){ const ev = R.pick(['The cookie decorating','The holiday movie','The snowman contest','The gift swap','Caroling']);
      const s = R.int(1, 7) * 60 + (l === 1 ? 0 : R.int(0, 11) * 5), d = l === 1 ? R.int(1, 3) * 60 : l === 2 ? R.int(2, 9) * 5 : R.int(7, 22) * 5, e = s + d;
      if (l === 2 && s % 60 + d >= 60) return null; if (l === 3 && s % 60 + d < 60) return null;
      const ans = pm(e);
      const dur = d >= 60 && d % 60 === 0 ? `${d / 60} ${pl(d / 60, 'hour')}` : `${d} minutes`;
      return { q:`${ev} starts at ${pm(s)} and lasts ${dur}. What time does it end?`, kind:'choice', a:ans,
        // every choice is a real time ("1:120 p.m." and "3:60 p.m." were choices); an hour short is always one of them
        choices:choices(ans, [pm(e - 60), ...R.shuffle([pm(e + 60), pm(e - 10), pm(e + 10)])]),
        hint:'Count on from the start time. Remember: 60 minutes make 1 hour.',
        steps:d % 60 === 0 ? [`Add ${d / 60} ${pl(d / 60, 'hour')} to ${pm(s)}`, `It ends at ${ans}`]
          : s % 60 + d === 60 ? [`${pm(s)} + ${d} minutes = ${pm(e)}`, `It ends at ${ans}`]
          : s % 60 + d > 60 ? [`${pm(s)} + ${60 - s % 60} minutes = ${pm(s - s % 60 + 60)}`, `${d} − ${60 - s % 60} = ${d - 60 + s % 60} minutes more.`, `It ends at ${ans}`]
          : [`Add the minutes: ${s % 60} + ${d} = ${s % 60 + d}.`, `It ends at ${ans}`] }; } },
    // 15 holiday shopping total (dollars and cents)
    { lv:[1,2,3], f(R, l){ const A = who(R), [x, y] = R.shuffle(['a roll of wrapping paper', 'a big bow', 'a gift bag', 'a pack of tags', 'a roll of ribbon', 'tape']).slice(0, 2);
      const a = l === 1 ? R.int(1, 6) * 100 + R.pick([0, 25, 50, 75]) : R.int(105, l === 2 ? 450 : 899), b = l === 1 ? R.int(1, 3) * 100 + R.pick([0, 25, 50]) : R.int(55, l === 2 ? 399 : 699), t = a + b;
      return { q:`${A} buys ${x} for ${dol(a)} and ${y} for ${dol(b)}. How much does ${A} spend in all? (Write it like 1.25.)`, kind:'num', a:t / 100, unit:'dollars',
        hint:'Add the two prices. Line up the dots, or change both to cents first.',
        steps:[`${dol(a)} = ${a}¢ and ${dol(b)} = ${b}¢.`, `${a} + ${b} = ${fmt(t)}¢.`, `${fmt(t)}¢ = ${dol(t)}. ${A} spends ${dol(t)}.`] }; } },
    // 16 making change
    { lv:[1,2,3], f(R, l){ const A = who(R), g = R.pick(GIFTS), bill = l === 1 ? 500 : l === 2 ? 1000 : 2000, price = l === 1 ? R.int(5, 19) * 25 : R.int(bill / 5, bill - 15), ch = bill - price;
      return { q:`${A} buys ${g} for ${dol(price)} and pays with a $${bill / 100} bill. How much change does ${A} get? (Write it like 1.25.)`, kind:'num', a:ch / 100, unit:'dollars',
        hint:`$${bill / 100}.00 is ${fmt(bill)}¢. Subtract the price, or count up from it.`,
        steps:[`$${bill / 100}.00 = ${fmt(bill)}¢ and ${dol(price)} = ${fmt(price)}¢.`, `${fmt(bill)} − ${fmt(price)} = ${fmt(ch)}¢.`, `The change is ${dol(ch)}.`] }; } },
    // 17 ribbon around a gift (perimeter)
    { lv:[1,2,3], f(R, l){ const A = who(R), w = R.int(l === 1 ? 2 : 4, l === 3 ? 18 : 10), h = R.int(2, l === 3 ? 14 : 9), p = 2 * (w + h);
      if (w === h && l > 1) return null;
      return { q:`${A} glues ribbon all the way around the edge of a flat gift card box. The box top is ${w} inches long and ${h} inches wide. How many inches of ribbon does ${A} need?`, kind:'num', a:p, unit:'inches',
        model:{ type:'rect', w, h, unit:'in' }, hint:'All the way around the edge is the perimeter. Add all 4 sides.',
        steps:[`The sides are ${w}, ${h}, ${w} and ${h} inches.`, `${w} + ${h} + ${w} + ${h} = ${p}.`, `${A} needs ${p} inches of ribbon.`] }; } },
    // 18 wrapping paper area
    { lv:[1,2,3], f(R, l){ const A = who(R), w = R.int(2, l === 1 ? 6 : 9), h = R.int(2, l === 1 ? 5 : 9), a = w * h;
      return { q:`${A} cuts a rectangle of wrapping paper that is ${w} squares long and ${h} squares wide. Each square is 1 square foot. What is the area of the paper?`, kind:'num', a, unit:'square feet',
        model:{ type:'rect', w, h, grid:true, labels:true }, hint:'Area is the number of squares that cover it. Multiply length × width, or count the squares.',
        steps:[`It has ${h} rows of ${w} squares.`, `${h} × ${w} = ${a}.`, `The area is ${a} square feet.`] }; } },
    // 19 missing side of the wrapping paper (area or perimeter known)
    { lv:[2,3], f(R, l){ const A = who(R), w = R.int(2, 9), h = R.int(2, 9), a = w * h;
      if (l === 2 || R.chance(.5)) return { q:`A piece of wrapping paper has an area of ${a} square inches. It is ${w} inches long. How many inches wide is it?`, kind:'num', a:h, unit:'inches',
        hint:`Area = length × width. Think: ${w} × ? = ${a}.`, steps:[`${w} × ? = ${a}.`, `${a} ÷ ${w} = ${h}.`, `It is ${h} inches wide.`] };
      const p = 2 * (w + h);
      return { q:`${A} puts ${p} inches of tinsel around a rectangle card. The card is ${w} inches long. How many inches wide is it?`, kind:'num', a:h, unit:'inches',
        hint:'The perimeter is two lengths and two widths. Take away the two lengths, then split what is left in half.',
        steps:[`Two lengths: ${w} + ${w} = ${2 * w}.`, `${p} − ${2 * w} = ${2 * h} for the two widths.`, `${2 * h} ÷ 2 = ${h}. It is ${h} inches wide.`] }; } },
    // 20 rounding the sleigh's miles
    { lv:[1,2,3], f(R, l){ const n = R.int(l === 1 ? 11 : 101, 999), p = l === 1 ? 10 : R.pick([10, 100]), r = roundTo(n, p);
      if (n % p === 0) return null;
      const dig = p === 10 ? n % 10 : Math.floor(n % 100 / 10), lo = n - n % p, hi = lo + p;
      return { q:`The sleigh flew ${n} miles to ${R.pick(TOWNS)}. Round ${n} to the nearest ${p === 10 ? 'ten' : 'hundred'}.`, kind:'num', a:r,
        hint:`Look at the ${p === 10 ? 'ones' : 'tens'} digit. 5 or more rounds up. 4 or less rounds down.`,
        steps:[`${n} is between ${lo} and ${hi}.`, `The ${p === 10 ? 'ones' : 'tens'} digit is ${dig}. ${dig >= 5 ? '5 or more, so round up' : '4 or less, so round down'}.`, `${n} rounds to ${r}.`] }; } },
    // 21 countdown to December 25
    { lv:[1,2,3], f(R, l){ if (l < 3 || R.chance(.4)){ const d = R.int(l === 1 ? 10 : 1, 24), a = 25 - d;
        return { q:`Today is December ${d}. How many days until Christmas on December 25?`, kind:'num', a, unit:'days',
          hint:'Subtract today\'s date from 25.', steps:[`25 − ${d} = ${a}.`, `There ${a === 1 ? 'is' : 'are'} ${a} ${pl(a, 'day')} to go.`] }; }
      const n = R.int(15, 29), a = 30 - n + 25;
      return { q:`Today is November ${n}. November has 30 days. How many days until December 25?`, kind:'num', a, unit:'days',
        hint:'Count the days left in November, then add the 25 days of December.',
        steps:[`Days left in November: 30 − ${n} = ${30 - n}.`, `Days in December up to the 25th: 25.`, `${30 - n} + 25 = ${a} days.`] }; } },
    // 22 advent calendar doors
    { lv:[1,2,3], f(R, l){ const A = who(R), o = l === 1 ? R.int(3, 20) : R.int(3, 10), t = 24; // levels 2 and 3 multiply: up to 10 doors
      if (l === 1) return { q:`${A}'s advent calendar has ${t} little doors. ${A} has opened ${o} of them. How many doors are still closed?`, kind:'num', a:t - o,
        hint:'Take away the doors that are open.', steps:[`${t} − ${o} = ${t - o}.`, `${t - o} doors are still closed.`] };
      const per = R.int(2, l === 2 ? 3 : 5), a = o * per;
      return { q:`Each door of ${A}'s advent calendar hides ${per} chocolates. ${A} has opened ${o} doors. How many chocolates has ${A} found?`, kind:'num', a,
        hint:'Each open door gives the same number of chocolates. Multiply.', steps:[`${o} doors × ${per} chocolates = ${a}.`, `${A} has found ${a} chocolates.`] }; } },
    // 23 reindeer legs
    { lv:[1,2,3], f(R, l){ const n = R.int(2, l === 1 ? 6 : 10), legs = 4 * n;
      if (l === 1 || R.chance(.5)) return { q:`${n} reindeer stand in the snow. Each reindeer has 4 legs. How many legs is that?`, kind:'num', a:legs,
        hint:'Skip count by 4s, or multiply.', steps:[`${n} × 4 = ${legs}.`, `There are ${legs} legs.`] };
      return { q:`An elf counts ${legs} reindeer legs in the barn. How many reindeer are in the barn?`, kind:'num', a:n,
        hint:'Each reindeer has 4 legs. How many 4s make the total?', steps:[`${legs} ÷ 4 = ${n}.`, `Check: ${n} × 4 = ${legs}.`, `There are ${n} reindeer.`] }; } },
    // 24 snowmen
    { lv:[1,2,3], f(R, l){ const A = who(R), n = R.int(2, l === 1 ? 5 : 9);
      if (l === 1) return { q:`${A} builds ${n} snowmen. Each snowman is made of 3 snowballs. How many snowballs does ${A} roll?`, kind:'num', a:3 * n,
        hint:'Skip count by 3s.', steps:[`${n} × 3 = ${3 * n}.`, `${A} rolls ${3 * n} snowballs.`] };
      const b = R.int(2, l === 2 ? 4 : 6), each = 3 + b, t = n * each;
      return { q:`Each snowman needs 3 snowballs and ${b} coal buttons. ${A} builds ${n} snowmen. How many snowballs and buttons does ${A} use in all?`, kind:'num', a:t,
        hint:'Find how many things ONE snowman uses. Then multiply by the number of snowmen.',
        steps:[`One snowman: 3 + ${b} = ${each} things.`, `${n} snowmen: ${n} × ${each} = ${t}.`, `${A} uses ${t} in all.`] }; } },
    // 25 hot cocoa marshmallows
    { lv:[1,2,3], f(R, l){ const A = who(R), c = R.int(2, l === 1 ? 5 : 9), m = R.int(2, l === 1 ? 5 : 8), u = c * m;
      if (l === 1) return { q:`${A} makes ${c} cups of hot cocoa and drops ${m} marshmallows into each cup. How many marshmallows does ${A} use?`, kind:'num', a:u,
        hint:'Equal groups: multiply.', steps:[`${c} × ${m} = ${u}.`, `${A} uses ${u} marshmallows.`] };
      const bag = u + R.int(3, 40);
      return { q:`A bag has ${bag} marshmallows. ${A} makes ${c} cups of hot cocoa with ${m} marshmallows in each cup. How many marshmallows are left in the bag?`, kind:'num', a:bag - u,
        hint:'Step 1: multiply to find how many go in the cups. Step 2: subtract from the bag.',
        steps:[`In the cups: ${c} × ${m} = ${u}.`, `Left: ${bag} − ${u} = ${bag - u}.`, `${bag - u} marshmallows are left.`] }; } },
    // 26 gumdrops on gingerbread houses
    { lv:[1,2,3], f(R, l){ const A = who(R), h = R.int(2, l === 1 ? 5 : 9), g = R.int(2, l === 1 ? 6 : 10), t = h * g;
      return { q:`${A} has ${t} gumdrops. ${A} puts the same number on each of ${h} gingerbread houses and uses them all. How many gumdrops go on each house?`, kind:'num', a:g,
        hint:`Share ${t} equally into ${h} groups. Think: ${h} × ? = ${t}.`, steps:[`${t} ÷ ${h} = ${g}.`, `Check: ${h} × ${g} = ${t}.`, `${g} gumdrops go on each house.`] }; } },
    // 27 snowball fight: how many more / in all
    { lv:[1,2,3], f(R, l){ const hi = l === 1 ? 99 : l === 2 ? 450 : 999, a = R.int(l === 1 ? 20 : 120, hi), b = R.int(l === 1 ? 10 : 100, hi); if (a === b) return null;
      const big = Math.max(a, b), sm = Math.min(a, b), redBig = a > b;
      if (R.chance(.5) || a + b > 999) return { q:`In a snowball fight, the Red team threw ${a} snowballs and the Green team threw ${b}. How many more snowballs did the ${redBig ? 'Red' : 'Green'} team throw?`, kind:'num', a:big - sm,
        hint:'"How many more" means find the difference. Subtract the smaller number from the bigger one.', steps:[`${big} − ${sm} = ${big - sm}.`, `The ${redBig ? 'Red' : 'Green'} team threw ${big - sm} more.`] };
      return { q:`In a snowball fight, the Red team threw ${a} snowballs and the Green team threw ${b}. How many snowballs were thrown in all?`, kind:'num', a:a + b,
        hint:'"In all" means add.', steps:[`${a} + ${b} = ${a + b}.`, `${a + b} snowballs were thrown.`] }; } },
    // 28 Santa's route: three stops
    { lv:[1,2,3], f(R, l){ const [t1, t2, t3] = R.shuffle(TOWNS).slice(0, 3), a = R.int(l === 1 ? 10 : 100, l === 1 ? 60 : 320), b = R.int(l === 1 ? 10 : 100, l === 1 ? 60 : 320), c = R.int(l === 1 ? 10 : 50, l === 1 ? 60 : 300), s = a + b + c;
      return { q:`On the sleigh route, Santa flies ${a} miles to ${t1}, then ${b} miles to ${t2}, then ${c} miles to ${t3}. How many miles is that in all?`, kind:'num', a:s, unit:'miles',
        hint:'Add the three distances. Add two first, then add the third.', steps:[`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${s}.`, `Santa flies ${s} miles.`] }; } },
    // 29 boxes of candy canes (multiples of 10)
    { lv:[1,2,3], f(R, l){ const n = R.int(2, l === 1 ? 5 : 9), m = l === 1 ? 1 : R.int(2, l === 2 ? 5 : 9), per = m * 10, t = n * per;
      return { q:`A store has ${n} boxes of candy canes. Each box holds ${per} candy canes. How many candy canes is that?`, kind:'num', a:t,
        hint:m === 1 ? 'Count by 10s.' : `Use a basic fact: ${n} × ${m}. Then think "tens".`,
        steps:m === 1 ? [`Count by 10s ${n} times: ${n} × 10 = ${t}.`, `There are ${t} candy canes.`] : [`${n} × ${m} = ${n * m}.`, `So ${n} × ${m} tens = ${n * m} tens = ${t}.`, `There are ${t} candy canes.`] }; } },
    // 30 estimate the lights by rounding
    { lv:[2,3], f(R, l){ const A = who(R), a = R.int(110, 480), b = R.int(110, 480), p = l === 2 ? 100 : R.pick([10, 100]), ra = roundTo(a, p), rb = roundTo(b, p), est = ra + rb;
      return { q:`${A} has a string of ${a} lights and a string of ${b} lights. Round each number to the nearest ${p === 10 ? 'ten' : 'hundred'}, then add to estimate the total. What is the estimate?`, kind:'num', a:est,
        hint:`Round each number to the nearest ${p === 10 ? 'ten' : 'hundred'} first. Then add the rounded numbers.`,
        steps:[`${a} rounds to ${ra}.`, `${b} rounds to ${rb}.`, `${ra} + ${rb} = ${est}. The estimate is about ${est} lights.`] }; } },
    // 31 which elf made the most toys (compare 3-digit numbers)
    { lv:[1,2,3], f(R, l){ const es = R.shuffle(ELVES).slice(0, 3), base = R.int(1, 8) * 100; const v = [];
      for (const _ of es){ let x, g = 0; do { x = l === 1 ? R.int(100, 999) : base + R.int(l === 2 ? 10 : 0, 99); } while (v.includes(x) && g++ < 50); v.push(x); }
      if (new Set(v).size < 3) return null;
      const most = R.chance(.5), i = v.indexOf(most ? Math.max(...v) : Math.min(...v)), ans = es[i];
      return { q:`${es.map((e, k) => `${e} made ${v[k]} toys`).join('. ')}. Which elf made the ${most ? 'MOST' : 'FEWEST'} toys?`, kind:'choice', a:ans, choices:es.slice(),
        hint:'Compare the hundreds first. If they are the same, compare the tens, then the ones.',
        steps:[`Put them in order from least to greatest: ${[...v].sort((x, y) => x - y).join(', ')}.`, `The ${most ? 'greatest' : 'least'} is ${v[i]}.`, `${ans} made the ${most ? 'most' : 'fewest'} toys.`] }; } },
    // 32 party teams / stocking stuffers (division with a check)
    { lv:[1,2,3], f(R, l){ const A = who(R), s = R.int(2, l === 1 ? 5 : 9), e = R.int(2, l === 1 ? 5 : 10), t = s * e;
      return { q:`${A} fills ${s} stockings with the same number of small toys. ${A} uses ${t} toys in all. How many toys are in each stocking?`, kind:'num', a:e,
        hint:`${s} stockings × ? toys = ${t} toys.`, steps:[`${t} ÷ ${s} = ${e}.`, `Check: ${s} × ${e} = ${t}.`, `Each stocking has ${e} toys.`] }; } },
    // 33 holiday party: tables and guests (two-step)
    { lv:[2,3], f(R, l){ const t = R.int(3, l === 2 ? 5 : 9), s = R.int(4, l === 2 ? 6 : 8), seats = t * s, k = R.int(2, seats - 2);
      return { q:`The holiday party has ${t} tables with ${s} chairs at each table. ${k} guests are sitting down. How many chairs are still empty?`, kind:'num', a:seats - k,
        hint:'Step 1: find how many chairs there are. Step 2: subtract the chairs being used.',
        steps:[`Chairs: ${t} × ${s} = ${seats}.`, `Empty: ${seats} − ${k} = ${seats - k}.`, `${seats - k} chairs are empty.`] }; } },
    // 34 ornaments on the tree in rows: missing factor fact
    { lv:[1,2,3], f(R, l){ const r = R.int(2, l === 1 ? 5 : 10), c = R.int(2, l === 1 ? 5 : 10), t = r * c, A = who(R);
      const ans = String(c), q = `${A} hangs ${t} ornaments on a tree in ${r} equal rows. Which number goes in the box? ${r} × ☐ = ${t}`;
      return { q, kind:'choice', a:ans, choices:choices(ans, [t - r, c + 1, c - 1, r]),
        hint:`Think: what times ${r} equals ${t}? You can divide ${t} ÷ ${r}.`, steps:[`${t} ÷ ${r} = ${c}.`, `${r} × ${c} = ${t}.`, `The missing number is ${c}.`] }; } }
  ];

  M['g3.xmas'] = { name:'Holiday math', unit:'xmas', gen(R, lvl){ return run(R, lvl, XMAS3); } };
})();
