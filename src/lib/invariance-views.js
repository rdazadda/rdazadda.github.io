import { FACTORS, TESTS } from '../data/nine-tests.js';

export const START = { part: 1, test: 2, step: 'fit', free: 'intercepts', visual: 0, verbal: 0, speed: 1, matter: 'intercepts' };
export const PARTS = ['One test, two lines', 'The steps', 'Find the tests', 'Which test do you trust?', 'Does it matter?'];
export const BRIEFS = [
  'Each test has a line that turns ability into a score. The slope of the line is the loading, and its height is the intercept.',
  'The sequence of tests, one step at a time. After Step 1, each step holds more numbers equal in the two schools and asks whether the model then fits worse.',
  'The scalar step, with equal intercepts, fits worse than the step before it. A score test for each intercept points to the ones behind this. Freeing them is called partial invariance.',
  'To put the two schools on one scale, each ability needs at least one trusted test, its marker. The marker itself cannot be tested, and the choice changes the result.',
  'The schools’ differences in ability, with every intercept held equal and with Lozenges and Addition freed.',
];
export const SEQUENCE = [
  {
    name: 'Step 0',
    steps: [
      { key: 'fit', number: '0.1', term: 'Goodness of fit', plain: 'each school alone' },
      { key: 'matrices', number: '0.2', term: 'Omnibus test', plain: 'equal covariance matrices' },
    ],
  },
  {
    name: 'Measurement invariance',
    steps: [
      { key: 'pattern', number: '1', term: 'Configural', plain: 'same pattern' },
      { key: 'loadings', number: '2', term: 'Metric / weak', plain: 'equal loadings' },
      { key: 'intercepts', number: '3', term: 'Scalar / strong', plain: 'equal intercepts' },
      { key: 'errors', number: '4', term: 'Strict / residual', plain: 'equal error variances' },
    ],
  },
  {
    name: 'Structural invariance',
    steps: [
      { key: 'variances', number: '1', term: 'Factor variances', plain: 'equal spread' },
      { key: 'covariances', number: '2', term: 'Factor covariances', plain: 'equal links' },
      { key: 'means', number: '3', term: 'Factor means', plain: 'equal averages' },
    ],
  },
];
export const FREES = [
  ['intercepts', 'None'],
  ['lozenges', 'Lozenges'],
  ['addition', 'Addition'],
  ['both', 'Both'],
];
export const MATTERS = [
  ['intercepts', 'All held equal'],
  ['both', 'Lozenges and Addition freed'],
];

const INK = '#30394f';
const TEXT = '#1f2933';
const MUTED = '#46505c';
const RULE = '#d3dae2';
const GRID = '#e3e8ee';
const DEEP = '#143d5e';
const SOFT = '#9aa5b1';
const LINES = ['#1f5a88', '#d55e00'];
const TONES = ['#1f5a88', '#b04a00'];
const MINUS = '−';
const FULL = Object.fromEntries(SEQUENCE.flatMap(({ steps }) => steps.map(({ key, term, plain }) => [key, `${term} (${plain})`])));
const BEFORE = { loadings: 'pattern', intercepts: 'loadings', errors: 'intercepts', variances: 'errors', covariances: 'variances', means: 'covariances' };
const DRAWN = { fit: 'pattern', matrices: 'pattern' };
const ASKS = {
  fit: 'Does the model fit within each school?',
  matrices: 'Do the two covariance matrices differ, on the whole?',
  pattern: 'Do the schools have the same factor structure, with the same abilities measured by the same tests?',
  loadings: 'Do the schools have the same loadings?',
  intercepts: 'Do the schools have the same intercepts?',
  errors: 'Do the schools have the same error variances?',
  variances: 'Are the factor variances the same in both schools?',
  covariances: 'Are the factor covariances the same in both schools?',
  means: 'Are the factor means the same in both schools?',
};
const SIZES = [
  ['wide', 1184],
  ['narrow', 940],
];
const FREED = [2, 6];

const twice = (draw) => SIZES.map(([size, W]) => draw(size, W)).join('');
const r1 = (v) => Math.round(v * 10) / 10;
const digits = (v, n) => {
  const k = Math.round(Math.abs(v) * 10 ** n);
  return { sign: v < 0 && k > 0 ? -1 : k > 0 ? 1 : 0, text: (k / 10 ** n).toFixed(n) };
};
const f2 = (v) => {
  const d = digits(v, 2);
  return (d.sign < 0 ? MINUS : '') + d.text;
};
const signed2 = (v) => {
  const d = digits(v, 2);
  return (d.sign < 0 ? MINUS : d.sign > 0 ? '+' : '') + d.text;
};
const bare = (v, n) => {
  const d = digits(v, n);
  return (d.sign < 0 ? MINUS : '') + d.text.replace(/^0/, '');
};
const b2 = (v) => bare(v, 2);
const b3 = (v) => bare(v, 3);
const b4 = (v) => bare(v, 4);
const marked = (v, n) => {
  const d = digits(v, n);
  return (d.sign < 0 ? MINUS : d.sign > 0 ? '+' : '') + d.text.replace(/^0/, '');
};
const signed3 = (v) => marked(v, 3);
const signed4 = (v) => marked(v, 4);
const whole = (v) => (v < 0 ? MINUS : '') + Math.abs(v);
const tick = (v) => f2(v).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
const pText = (p) => (p < 0.001 ? '&lt; .001' : `= ${(p < 0.1 ? p.toFixed(3) : p.toFixed(2)).replace(/^0/, '')}`);
const pShort = (p) => pText(p).replace('= ', '');
const lower = (text) => text[0].toLowerCase() + text.slice(1);
const higher = (result, v) => result.schools[v > 0 ? 0 : 1].name;

const T = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'start'}" dominant-baseline="central" font-size="${o.z || 13}"${o.w ? ` font-weight="${o.w}"` : ''}${o.halo ? ' stroke="#ffffff" stroke-width="4" paint-order="stroke"' : ''} fill="${o.c || TEXT}">${s}</text>`;
const LN = (x1, y1, x2, y2, c = INK, w = 1, dash = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}></line>`;
const DOT = (x, y, r, fill, stroke = '#ffffff', sw = 1.5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"></circle>`;
const SVG = (size, w, h, label, body) => `<svg class="${size}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;

const status = (text) => `<p class="status">${text}</p>`;
const note = (text) => `<p class="note">${text}</p>`;
const fact = (label, value, sub = '') => `<div><dt>${label}</dt><dd><b>${value}</b></dd>${sub ? `<dd>${sub}</dd>` : ''}</div>`;
const facts = (items) => `<dl class="facts">${items.join('')}</dl>`;
const pair = (first, left, right) => `<div class="pair" style="--first: ${first}"><div>${left}</div><div>${right}</div></div>`;
const ask = (key) => `<p class="ask">${ASKS[key]}</p>`;
const table = (name, heads, rows) => `<table class="${name}"><thead><tr>${heads.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;

function lines(result, i, w, h, size) {
  const f = TESTS[i].factor;
  const model = result.models.both;
  const [P, Q] = model.schools;
  const slope = P.loadings[i];
  const height = [P.intercepts[i], Q.intercepts[i]];
  const mean = Q.means[f];
  const sd = Math.sqrt(Q.variances[f]);
  const m = { l: 60, r: 18, t: 12, b: 52 };
  const X = (v) => m.l + ((v + 3) / 6) * (w - m.l - m.r);
  const Y = (v) => m.t + ((2.5 - v) / 5) * (h - m.t - m.b);
  const at = (g, x) => height[g] + slope * x;
  const same = model.held.intercepts.includes(i);
  const span = [
    [-2, 2],
    [mean - 2 * sd, mean + 2 * sd],
  ];
  const dash = (g) => (g === 1 && same ? '10 7' : '');
  let s = '';
  for (let v = -2; v <= 2; v += 1) s += LN(m.l, Y(v), w - m.r, Y(v), GRID) + T(m.l - 10, Y(v), whole(v), { a: 'end' });
  for (let v = -3; v <= 3; v += 1) s += LN(X(v), h - m.b, X(v), h - m.b + 5) + T(X(v), h - m.b + 17, whole(v), { a: 'middle' });
  s += LN(m.l, h - m.b, w - m.r, h - m.b, INK, 1.25) + LN(m.l, m.t, m.l, h - m.b, INK, 1.25);
  s += T((m.l + w - m.r) / 2, h - 11, `${FACTORS[f].name} ability in ${result.schools[0].name}’s standard deviations (0 = ${result.schools[0].name}’s average)`, { a: 'middle' });
  s += `<text transform="translate(13 ${r1((m.t + h - m.b) / 2)}) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="13" fill="${TEXT}">Score on the test, in standard deviations</text>`;
  [0, 1].forEach((g) => {
    s += LN(X(span[g][0]), Y(at(g, span[g][0])), X(span[g][1]), Y(at(g, span[g][1])), LINES[g], 3, dash(g));
  });
  if (!same) {
    const top = Math.min(Y(at(0, 1)), Y(at(1, 1)));
    const bottom = Math.max(Y(at(0, 1)), Y(at(1, 1)));
    s += LN(X(1), top + 3, X(1), bottom - 3, INK, 1.5) + LN(X(1) - 5, top + 3, X(1) + 5, top + 3, INK, 1.5) + LN(X(1) - 5, bottom - 3, X(1) + 5, bottom - 3, INK, 1.5);
    s += T(X(1) + 12, bottom + 16, `${f2(Math.abs(height[0] - height[1]))} SD apart`, { w: 700, halo: true });
  }
  s += DOT(X(0), Y(at(0, 0)), 6, LINES[0]) + DOT(X(mean), Y(at(1, mean)), 6, LINES[1]);
  result.schools.forEach((school, g) => {
    const y = m.t + 18 + g * 22;
    s += LN(m.l + 16, y, m.l + 44, y, LINES[g], 3, dash(g)) + T(m.l + 52, y, `${school.name}, ${school.people} children`, { z: 14, w: 600, c: TONES[g], halo: true });
  });
  return SVG(size, w, h, `The line of ${TESTS[i].label} in each school`, s);
}

function reading(result, i) {
  const model = result.models.both;
  const [P, Q] = model.schools;
  const same = model.held.intercepts.includes(i);
  const { signed, size } = model.gaps[i];
  const band = size < 0.2 ? 'under .20' : size < 0.4 ? 'small, .20 to .40' : size < 0.7 ? 'medium, .40 to .70' : 'large, .70 or more';
  const held = 'held equal in both schools';
  return (
    status(same ? 'One line for both schools' : 'Same slope, different heights') +
    facts([
      fact('Loading (slope)', b2(P.loadings[i]), held),
      same ? fact('Intercept (height)', f2(P.intercepts[i]), held) : fact('Intercept (height)', `<span class="first">${f2(P.intercepts[i])}</span> and <span class="second">${f2(Q.intercepts[i])}</span>`, result.schools.map((school) => school.name).join(' and ')),
      fact('Gap at the same ability', same ? '0' : `${f2(Math.abs(signed))} SD`, same ? 'held equal' : `${higher(result, signed)} higher`),
      fact('Effect size (dMACS)', same ? '0' : f2(size), same ? 'held equal' : `${band} (Nye et al., 2019)`),
    ])
  );
}

function oneTest(result, { test }) {
  const plot = twice((size, W) => lines(result, test, Math.round(W * 0.62), 400, size));
  const hint = note('Each line spans about 95% of the school’s children, and the dot is the school’s average. A score of 0 is the average of all the children.');
  return pair('62%', plot + hint, reading(result, test));
}

const COLUMNS = [[34, 26], [8.6, 9.4], [3.8, 4.4], [7, 7.6], [5.2, 5.8], [6.4, 7.2], [5.8, 6.4], [11, 11.6], [3.8, 4.4], [7, 7.6], [7.4, 9.6]];

function stepsTable(result, chosen) {
  const blank = (n) => '<td></td>'.repeat(n);
  const model = (fit) => `<td>${f2(fit.chisq)}</td><td>${fit.df}</td><td>${pShort(fit.p)}</td>`;
  const indices = (fit) => `${model(fit)}<td>${b3(fit.cfi)}</td><td>${b3(fit.rmsea)}</td><td>${b3(fit.srmr)}</td>`;
  const row = (key, name, cells, kind = '') => `<tr class="${kind}${key === chosen ? ' on' : ''}"><th scope="row">${name}</th>${cells}</tr>`;
  const rows = SEQUENCE.flatMap(({ name, steps }) => [
    `<tr class="group"><th colspan="11" scope="colgroup">${name}</th></tr>`,
    ...steps.flatMap(({ key, number, term, plain }) => {
      const label = `${number} ${term} <span class="plain">(${plain})</span>`;
      if (key === 'fit') return [row(key, label, blank(10)), ...result.alone.map((fit, g) => row(key, `<span class="${g === 0 ? 'first' : 'second'}">${result.schools[g].name}</span>`, indices(fit) + blank(4), 'school'))];
      if (key === 'matrices') return [row(key, label, model(result.whole) + blank(7))];
      const fit = result.models[key];
      const last = result.models[BEFORE[key]];
      return [row(key, label, indices(fit) + (last ? `<td>${f2(fit.rise.chisq)}</td><td>${fit.rise.df}</td><td>${pShort(fit.rise.p)}</td><td>${signed4(fit.cfi - last.cfi)}</td>` : blank(4)))];
    }),
  ]);
  const heads = ['Chi-square', 'df', 'p', 'CFI', 'RMSEA', 'SRMR', 'Rise in<br>chi-square', 'df', 'p', 'Change<br>in CFI'];
  const columns = COLUMNS.map(([wide, narrow]) => `<col style="--wide: ${wide}%; --narrow: ${narrow}%">`).join('');
  return `<table class="fits"><colgroup>${columns}</colgroup><thead><tr><th scope="col" rowspan="2">Step</th><th scope="colgroup" colspan="6">The model</th><th scope="colgroup" colspan="4">Against the step before</th></tr><tr>${heads.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

function rules(result, chosen, w, size) {
  const label = 172;
  const cW = Math.round((w - label - 56) * 0.5);
  const f0 = label + cW + 56;
  const fW = w - f0 - 48;
  const gap = 46;
  const heads = [34, 198];
  const tops = [62, 226];
  const low = tops[0] + 2 * gap + 22;
  const bottom = tops[1] + 2 * gap + 22;
  const CX = (v) => label + (v / 45) * cW;
  const FX = (v) => f0 + (Math.log10(v / 0.001) / Math.log10(50)) * fW;
  let s = T(label, 10, 'Rise in chi-square', { w: 700 }) + T(f0, 10, 'Fall in CFI', { w: 700 });
  [0.002, 0.005, 0.01].forEach((v, k) => {
    const y = low + 14 + (k % 2) * 15;
    s += LN(FX(v), tops[0] - 20, FX(v), y - 8, INK, 1, '4 3') + T(FX(v), y, b3(v).replace(/0+$/, ''), { a: 'middle', z: 12 });
  });
  s += LN(label, tops[0] - 20, label, bottom) + LN(label, bottom, label + cW, bottom);
  [0, 10, 20, 30, 40].forEach((v) => {
    s += LN(CX(v), bottom, CX(v), bottom + 5) + T(CX(v), bottom + 16, String(v), { a: 'middle', z: 12 });
  });
  SEQUENCE.slice(1).forEach(({ name, steps }, block) => {
    s += T(0, heads[block], name, { z: 12.5, c: MUTED });
    steps
      .filter(({ key }) => BEFORE[key])
      .forEach(({ key, term, plain }, k) => {
        const y = tops[block] + k * gap;
        const on = key === chosen;
        const { rise, cfi } = result.models[key];
        const weight = on ? 700 : 400;
        const color = on ? DEEP : TEXT;
        s += T(0, y - 8, term, { w: weight, c: color }) + T(0, y + 8, `(${plain})`, { c: color });
        s += `<rect x="${label}" y="${y - 6}" width="${r1(CX(rise.chisq) - label)}" height="12" fill="${on ? DEEP : SOFT}"></rect>`;
        s += LN(CX(rise.limit), y - 13, CX(rise.limit), y + 13, INK, 2) + T(CX(rise.limit), y - 21, f2(rise.limit), { a: 'middle', z: 11.5 });
        s += T(label + cW + 8, y, f2(rise.chisq), { w: weight });
        if (block > 0) return;
        const drop = result.models[BEFORE[key]].cfi - cfi;
        s += DOT(FX(drop), y, on ? 6.5 : 5.5, on ? DEEP : SOFT) + T(w - 2, y, b4(drop), { a: 'end', w: weight });
      });
  });
  return SVG(size, w, bottom + 30, 'Each step against the step before', s);
}

function stepFacts(result, key) {
  const [first, second] = result.alone;
  const each = (text) => `<span class="first">${text(first)}</span> and <span class="second">${text(second)}</span>`;
  if (key === 'fit') {
    return (
      status(FULL.fit) +
      ask(key) +
      facts([fact('Chi-square', each((fit) => f2(fit.chisq)), `${first.df} df each, p ${pText(first.p)} and p ${pText(second.p)}`), fact('CFI', each((fit) => b3(fit.cfi))), fact('RMSEA', each((fit) => b3(fit.rmsea))), fact('SRMR', each((fit) => b3(fit.srmr)))])
    );
  }
  if (key === 'matrices') {
    const { chisq, df, p, limit } = result.whole;
    return status(FULL.matrices) + ask(key) + facts([fact('Chi-square', f2(chisq), `${df} df, p ${pText(p)}`), fact('.05 critical value', f2(limit))]) + note('The test compares variances and covariances only. The schools’ average scores play no part in it.');
  }
  const fit = result.models[key];
  if (key === 'pattern') {
    return status(FULL.pattern) + ask(key) + facts([fact('Chi-square', f2(fit.chisq), `${fit.df} df, p ${pText(fit.p)}, the sum of ${f2(first.chisq)} and ${f2(second.chisq)} from the two schools`), fact('CFI', b3(fit.cfi)), fact('RMSEA', b3(fit.rmsea)), fact('SRMR', b3(fit.srmr))]);
  }
  const last = result.models[BEFORE[key]];
  return (
    status(`${FULL[key]}, against ${lower(FULL[BEFORE[key]])}`) +
    ask(key) +
    facts([fact('Rise in chi-square', f2(fit.rise.chisq), `on ${fit.rise.df} df, p ${pText(fit.rise.p)}`), fact('Change in CFI', signed4(fit.cfi - last.cfi)), fact('Change in RMSEA', signed3(fit.rmsea - last.rmsea)), fact('Change in SRMR', signed3(fit.srmr - last.srmr))]) +
    (fit.held.variances ? note('A structural step does not have to hold. A difference here is a difference between the schools, not a fault of the tests.') : '')
  );
}

function steps(result, { step }) {
  const chart = twice((size, W) => rules(result, step, Math.round(W * 0.6), size));
  const limits = note('The mark on each bar is the .05 critical value. The dashed lines are published limits for the fall in CFI, on a log scale. They are .002 (Meade et al., 2008), .005 (Chen, 2007) and .01 (Chen, 2007; Cheung &amp; Rensvold, 2002). Chen sets .005 for small, unequal groups of 300 people or fewer and .01 for larger, equal ones. He reads both together with the change in RMSEA or SRMR, and Meade et al. set theirs for loadings and intercepts. The structural steps compare the schools, not the tests, so no limit is drawn for them.');
  return `${stepsTable(result, step)}<div class="below">${pair('60%', chart + limits, stepFacts(result, step))}</div>`;
}

function bars(result, key, w, size) {
  const model = result.models[key];
  const rowH = 27;
  const top = 30;
  const extra = 10;
  const x0 = 276;
  const x1 = w - 60;
  const X = (v) => x0 + (v / 20) * (x1 - x0);
  const bottom = top + 9 * rowH + 2 * extra + 4;
  const mark = X(result.limit);
  let s = LN(mark, top - 12, mark, bottom, INK, 1, '4 3') + T(mark, 8, f2(result.limit), { a: 'middle', z: 12 });
  TESTS.forEach((test, i) => {
    const y = top + i * rowH + test.factor * extra + rowH / 2;
    if (i % 3 === 0) s += T(0, y, FACTORS[test.factor].name, { w: 700 });
    s += T(62, y, test.label, { z: 14 });
    const v = model.scores[i];
    if (v === null) {
      const gap = model.gaps[i].signed;
      s += `<rect x="${r1(mark - 2)}" y="${r1(y - rowH / 2)}" width="4" height="${rowH}" fill="#ffffff"></rect>` + T(x0 + 2, y, `Freed. ${higher(result, gap)} higher by ${f2(Math.abs(gap))} SD`, { w: 700, c: DEEP });
    } else {
      const over = v >= result.limit;
      s += `<rect x="${x0}" y="${r1(y - 7)}" width="${r1(Math.max(1, X(v) - x0))}" height="14" fill="${over ? DEEP : SOFT}"></rect>` + T((over ? X(v) : mark) + 7, y, f2(v), { w: over ? 700 : 400 });
    }
  });
  s += LN(x0, top - 12, x0, bottom) + LN(x0, bottom, x1, bottom);
  [0, 5, 10, 15, 20].forEach((v) => {
    s += LN(X(v), bottom, X(v), bottom + 5) + T(X(v), bottom + 16, String(v), { a: 'middle', z: 12 });
  });
  const title = ['Estimated fall in chi-square', 'if the test’s intercept is freed'];
  const rows = size === 'wide' ? [title.join(' ')] : title;
  rows.forEach((text, k) => {
    s += T((x0 + x1) / 2, bottom + 37 + k * 17, text, { a: 'middle' });
  });
  return SVG(size, w, bottom + 33 + rows.length * 17, 'Score test of each test’s intercept', s);
}

function sizes(result, key, w, size) {
  const { held, gaps } = result.models[key];
  const freed = FREED.filter((i) => !held.intercepts.includes(i));
  const x0 = 8;
  const x1 = w - 14;
  const X = (v) => x0 + v * (x1 - x0);
  const y = 62;
  let s = T(0, 10, 'Size of each freed gap (dMACS)', { w: 700 }) + LN(x0, y, x1, y, INK, 1.25);
  [
    [0, '0'],
    [0.2, '.20'],
    [0.4, '.40'],
    [0.7, '.70'],
    [1, '1'],
  ].forEach(([v, text]) => {
    s += LN(X(v), y - 5, X(v), y + 5) + T(X(v), y + 17, text, { a: 'middle', z: 12 });
  });
  [
    ['small', 0.3],
    ['medium', 0.55],
    ['large', 0.85],
  ].forEach(([name, v]) => {
    s += T(X(v), y + 36, name, { a: 'middle', z: 12.5 });
  });
  if (!freed.length) s += T((x0 + x1) / 2, y - 19, 'Nothing freed yet', { a: 'middle' });
  freed.forEach((i) => {
    const v = gaps[i].size;
    const text = `${TESTS[i].label} ${f2(v)}`;
    s += DOT(X(v), y, 6.5, DEEP) + (i === FREED[1] ? T(X(v) + 6, y - 19, text, { a: 'end', w: 700 }) : T(X(v) - 6, y - 19, text, { w: 700 }));
  });
  return SVG(size, w, y + 48, 'Effect size of each freed test', s);
}

function findFacts(result, key) {
  const fit = result.models[key];
  const worse = fit.rise.p < 0.05;
  const base = lower(FULL.loadings);
  const text = !worse ? `No clear loss against ${base}` : key === 'intercepts' ? `Worse than ${base}` : `Still worse than ${base}`;
  return status(text) + facts([fact('Chi-square', f2(fit.chisq), `${fit.df} df`), fact('Rise from metric / weak', f2(fit.rise.chisq), `on ${fit.rise.df} df, p ${pText(fit.rise.p)}`), fact('CFI', b3(fit.cfi)), fact('RMSEA', b3(fit.rmsea))]);
}

function find(result, { free }) {
  const chart = twice((size, W) => bars(result, free, Math.round(W * 0.58), size));
  const line = note(`The dashed line is the .05 critical value on 1 degree of freedom, ${f2(result.limit)}.`);
  const gaps = twice((size, W) => sizes(result, free, W - Math.round(W * 0.58) - 44, size));
  const bands = note('Small, medium and large follow the bands Nye et al. (2019) set by simulation from the sizes found in published studies. Their second set, .40, .60 and .80, is for one item in a scale of eight.');
  return pair('58%', chart + line, `${findFacts(result, free)}<div class="below">${gaps}</div>${bands}`);
}

const SCALE = { low: -1.6, high: 1.4 };
const STRIPS = { wide: 540, narrow: 430 };

function strip(result, f, j, size) {
  const w = STRIPS[size];
  const { value, low, high } = result.trusted[j].differences[f];
  const X = (v) => 10 + ((v - SCALE.low) / (SCALE.high - SCALE.low)) * (w - 20);
  const y = 44;
  let s = LN(X(0), 0, X(0), 72, INK, 1);
  s += LN(X(low), y, X(high), y, DEEP, 2.5) + LN(X(low), y - 6, X(low), y + 6, DEEP, 2.5) + LN(X(high), y - 6, X(high), y + 6, DEEP, 2.5) + DOT(X(value), y, 6.5, DEEP);
  s += `<rect x="${r1(X(value) - 24)}" y="${y - 31}" width="48" height="18" fill="#ffffff"></rect>` + T(X(value), y - 22, signed2(value), { a: 'middle', w: 700, z: 14 });
  return SVG(size, w, 72, `Difference in ${FACTORS[f].name} ability when ${TESTS[3 * f + j].label} is trusted`, s);
}

function axis(result, size) {
  const w = STRIPS[size];
  const X = (v) => 10 + ((v - SCALE.low) / (SCALE.high - SCALE.low)) * (w - 20);
  let s = LN(10, 6, w - 10, 6);
  [-1.5, -1, -0.5, 0, 0.5, 1].forEach((v) => {
    s += LN(X(v), 6, X(v), 11) + T(X(v), 22, tick(v), { a: 'middle', z: 12 });
  });
  s += T(10, 42, `${result.schools[0].name} ahead`, { z: 12.5 }) + T(w - 10, 42, `${result.schools[1].name} ahead`, { a: 'end', z: 12.5 });
  return SVG(size, w, 54, `Difference in ability, ${result.schools[1].name} minus ${result.schools[0].name}, in ${result.schools[0].name}’s standard deviations`, s);
}

function others(result, f, j) {
  const { differences, gaps } = result.trusted[j];
  const rest = [0, 1, 2].filter((k) => k !== j).map((k) => {
    const v = gaps[3 * f + k].signed;
    return `<span>${TESTS[3 * f + k].label}: ${Math.abs(v) < 0.005 ? 'no gap' : `${higher(result, v)} higher by ${f2(Math.abs(v))}`}</span>`;
  });
  return `<div class="others"><b>${signed2(differences[f].value)} SD, p ${pText(differences[f].p)}</b><span class="label">Average gap then left in the other two tests</span>${rest.join('')}</div>`;
}

function trust(result, state) {
  const rows = FACTORS.map(({ key, name }, f) => `<div class="result"><b>${name}</b><div class="strip">${twice((size) => strip(result, f, state[key], size))}</div>${others(result, f, state[key])}</div>`);
  const scale = `<div class="scale"><div class="strip">${twice((size) => axis(result, size))}</div></div>`;
  const [first, second] = result.schools;
  const same = `<div class="same">${facts([fact('Fit, the same for every choice', f2(result.trusted[0].chisq), `chi-square on ${result.trusted[0].df} df`)])}</div>`;
  return `<div class="results">${rows.join('')}</div>${scale}${note(`Difference in ability, ${second.name} minus ${first.name}, in ${first.name}’s standard deviations, with its 95% interval.`)}${same}`;
}

function matterPlot(result, chosen, w, size) {
  const low = -1;
  const high = 1.2;
  const left = 78;
  const X = (v) => left + ((v - low) / (high - low)) * (w - left - 16);
  const top = 20;
  const gap = 66;
  const bottom = top + 3 * gap;
  let s = LN(X(0), top - 8, X(0), bottom, INK, 1);
  FACTORS.forEach(({ name }, f) => {
    const y = top + f * gap + gap / 2;
    s += T(0, y, name, { w: 700, z: 15 });
    if (f > 0) s += LN(0, top + f * gap, w, top + f * gap, RULE);
    MATTERS.forEach(([key], k) => {
      const d = result.models[key].differences[f];
      const on = key === chosen;
      const at = y + (k === 0 ? -11 : 11);
      const from = X(d.low);
      const to = X(d.high);
      const color = on ? DEEP : SOFT;
      const width = on ? 2.5 : 1.5;
      s += LN(from, at, to, at, color, width) + LN(from, at - 5, from, at + 5, color, width) + LN(to, at - 5, to, at + 5, color, width);
      s += on ? DOT(X(d.value), at, 6.5, DEEP) : DOT(X(d.value), at, 5.5, '#ffffff', SOFT, 2);
      s += T(to + 9, at, signed2(d.value), { w: on ? 700 : 400, z: on ? 14 : 13, halo: true });
    });
  });
  s += LN(left, bottom, w - 16, bottom);
  [-1, -0.5, 0, 0.5, 1].forEach((v) => {
    s += LN(X(v), bottom, X(v), bottom + 5) + T(X(v), bottom + 16, tick(v), { a: 'middle', z: 12 });
  });
  s += T(left, bottom + 38, `${result.schools[0].name} ahead`, { z: 12.5 }) + T(w - 16, bottom + 38, `${result.schools[1].name} ahead`, { a: 'end', z: 12.5 });
  return SVG(size, w, bottom + 50, 'Difference between the schools on each ability', s);
}

function matterTable(result, key, name, on) {
  const rows = FACTORS.map((factor, f) => {
    const d = result.models[key].differences[f];
    return `<tr><th scope="row">${factor.name}</th><td><b>${signed2(d.value)}</b></td><td>${f2(d.low)} to ${f2(d.high)}</td><td>${pText(d.p).replace('= ', '')}</td></tr>`;
  });
  return `<p class="name${on ? ' on' : ''}">${name}</p>${table('differences', ['Ability', 'Difference', '95% interval', 'p'], rows)}`;
}

function matter(result, { matter: chosen }) {
  const plot = twice((size, W) => matterPlot(result, chosen, Math.round(W * 0.56), size));
  const [first, second] = result.schools;
  const about = note(`Difference in ability, ${second.name} minus ${first.name}, in ${first.name}’s standard deviations, with its 95% interval. Filled marks follow the choice above.`);
  return pair('56%', plot + about, MATTERS.map(([key, name]) => matterTable(result, key, name, key === chosen)).join(''));
}

export const panel = (result, state) => [oneTest, steps, find, trust, matter][state.part - 1](result, state);

const WIDE_NAMES = [['Visual', 'perception'], ['Cubes'], ['Lozenges'], ['Paragraph', 'comprehension'], ['Sentence', 'completion'], ['Word meaning'], ['Addition'], ['Counting dots'], ['Straight and', 'curved', 'capitals']];
const NARROW_NAMES = [['Visual', 'perception'], ['Cubes'], ['Lozenges'], ['Paragraph', 'compre-', 'hension'], ['Sentence', 'completion'], ['Word', 'meaning'], ['Addition'], ['Counting', 'dots'], ['Straight', 'and curved', 'capitals']];
const GEOMETRY = {
  wide: { W: 1184, H: 640, X0: 92, BW: 107, g1: 10, g2: 31, BT: 271, BH: 98, rx: 64, ry: 30, PC: 126, GC: 514, foot: 14, spread: 0.2576, aIn: 26, aOut: 12, kIn: 44, kOut: 80, name: 13, lh: 15, num: 13.5, inside: 13.5, apart: 10, lab: 12.5, oval: 15, side: 9, left: 214, cell: 14.5, names: WIDE_NAMES },
  narrow: { W: 940, H: 640, X0: 58, BW: 86, g1: 8, g2: 27, BT: 271, BH: 98, rx: 54, ry: 30, PC: 126, GC: 514, foot: 11, spread: 0.3, aIn: 22, aOut: 10, kIn: 44, kOut: 80, name: 12, lh: 14, num: 12.5, inside: 11.5, apart: 7, lab: 11.5, oval: 14, side: 6, left: 170, cell: 13, names: NARROW_NAMES },
};
const centers = (G) => TESTS.map((test, i) => G.X0 + G.BW / 2 + i * (G.BW + G.g1) + test.factor * (G.g2 - G.g1));
const pt = (x, y) => `${r1(x)} ${r1(y)}`;

function arrow(sx, sy, tx, ty, w) {
  const len = Math.hypot(tx - sx, ty - sy);
  const ux = (tx - sx) / len;
  const uy = (ty - sy) / len;
  const hl = 10 + w;
  const hh = 3 + 0.7 * w;
  const bx = tx - ux * hl;
  const by = ty - uy * hl;
  const h = w / 2;
  return {
    d: `M${pt(sx - uy * h, sy + ux * h)}L${pt(bx - uy * h, by + ux * h)}L${pt(bx - uy * hh, by + ux * hh)}L${pt(tx, ty)}L${pt(bx + uy * hh, by - ux * hh)}L${pt(bx + uy * h, by - ux * h)}L${pt(sx + uy * h, sy - ux * h)}Z`,
    left: Math.max(0, tx - Math.min(bx - uy * hh, bx + uy * hh)),
    right: Math.max(0, Math.max(bx - uy * hh, bx + uy * hh) - tx),
  };
}

const head = (tx, ty, uy) => `<path d="M${pt(tx, ty)}L${pt(tx - 4, ty - uy * 9)}L${pt(tx + 4, ty - uy * 9)}Z" fill="${INK}"></path>`;

function arcs(G, { held, schools }) {
  const cx = centers(G);
  const at = [cx[1], cx[4], cx[7]];
  let s = '';
  schools.forEach(({ correlations }, g) => {
    const cy = g === 0 ? G.PC : G.GC;
    const dir = g === 0 ? -1 : 1;
    const arc = (x1, x2, dx, k, v) => {
      const tip = cy + dir * G.ry * Math.sqrt(1 - (dx / G.rx) ** 2);
      const yb = tip + dir * 9;
      s += `<path d="M${pt(x1, yb)}C${pt(x1, yb + dir * k)} ${pt(x2, yb + dir * k)} ${pt(x2, yb)}" fill="none" stroke="${INK}" stroke-width="1.5"></path>` + head(x1, tip, -dir) + head(x2, tip, -dir);
      s += T((x1 + x2) / 2, yb + dir * (0.75 * k + 12), b2(v), { a: 'middle', z: G.num, w: 600, c: held.covariances ? INK : TONES[g] });
    };
    arc(at[0] + G.aIn, at[1] - G.aIn, G.aIn, G.kIn, correlations[0]);
    arc(at[1] + G.aIn, at[2] - G.aIn, G.aIn, G.kIn, correlations[2]);
    arc(at[0] - G.aOut, at[2] + G.aOut, G.aOut, G.kOut, correlations[1]);
  });
  return s;
}

function sideLabels(G, schools) {
  const small = { z: G.lab, c: MUTED };
  const low = G.BT + G.BH;
  return (
    schools.map((school, g) => T(0, (g === 0 ? G.PC : G.GC) - 9, school.name, { z: 15, w: 700, c: TONES[g] }) + T(0, (g === 0 ? G.PC : G.GC) + 10, `${school.people} children`)).join('') +
    T(0, G.BT - 15, 'loading', small) +
    T(0, low + 15, 'loading', small) +
    T(0, low - 32, 'intercept', small) +
    (G.X0 > 80 ? T(0, low - 13, 'error variance', small) : T(0, low - 18, 'error', small) + T(0, low - 6, 'variance', small))
  );
}

function block(G, f, { held, schools }, heavy) {
  const cx = centers(G);
  const [P, Q] = schools;
  const ovals = [G.PC, G.GC].map((cy) => ({ cx: cx[1 + 3 * f], cy }));
  let under = '';
  let over = '';
  const both = (x, y, a, b, same, text) => T(x, y, same ? text(a) : `<tspan fill="${TONES[0]}">${text(a)}</tspan><tspan dx="${G.apart}" fill="${TONES[1]}">${text(b)}</tspan>`, { a: 'middle', z: G.inside, w: 600, c: INK });
  for (let j = 0; j < 3; j += 1) {
    const i = 3 * f + j;
    [0, 1].forEach((g) => {
      const o = ovals[g];
      const v = schools[g].loadings[i];
      const down = g === 0;
      const side = Math.sign(cx[i] - o.cx);
      const d = Math.max(-0.8 * G.rx, Math.min(0.8 * G.rx, (cx[i] - o.cx) * G.spread));
      const foot = cx[i] - side * G.foot;
      const start = o.cy + (down ? 1 : -1) * (G.ry * Math.sqrt(1 - (d / G.rx) ** 2) - 4);
      const a = arrow(o.cx + d, start, foot, down ? G.BT : G.BT + G.BH, 1 + 5 * Math.abs(v));
      under += `<path d="${a.d}" fill="${LINES[g]}"></path>`;
      const y = down ? G.BT - 15 : G.BT + G.BH + 15;
      const color = held.loadings.includes(i) ? INK : TONES[g];
      over += side < 0 ? T(foot - a.left - 7, y, b2(v), { a: 'end', z: G.num, w: 600, c: color }) : T(foot + a.right + 7, y, b2(v), { z: G.num, w: 600, c: color });
    });
    const x = cx[i] - G.BW / 2;
    const bold = heavy && held.intercepts.includes(i);
    over += `<rect x="${r1(x)}" y="${G.BT}" width="${G.BW}" height="${G.BH}" fill="#ffffff" stroke="${INK}" stroke-width="${bold ? 3 : 1.5}"></rect>`;
    const names = G.names[i];
    const middle = G.BT + 4 + (G.BH - 50) / 2;
    names.forEach((text, k) => {
      over += T(cx[i], middle + (k - (names.length - 1) / 2) * G.lh, text, { a: 'middle', z: G.name, w: bold ? 700 : 400 });
    });
    over += LN(x + 8, G.BT + G.BH - 46, x + G.BW - 8, G.BT + G.BH - 46, RULE);
    over += both(cx[i], G.BT + G.BH - 32, P.intercepts[i], Q.intercepts[i], held.intercepts.includes(i), f2);
    over += both(cx[i], G.BT + G.BH - 13, P.errors[i], Q.errors[i], held.errors.includes(i), b2);
  }
  ovals.forEach((o, g) => {
    under += `<ellipse cx="${r1(o.cx)}" cy="${o.cy}" rx="${G.rx - 1}" ry="${G.ry - 1}" fill="#ffffff" stroke="${LINES[g]}" stroke-width="2"></ellipse>` + T(o.cx, o.cy, FACTORS[f].name, { a: 'middle', z: G.oval, w: 700 });
    const rows = [];
    if (held.intercepts.length) rows.push(['average', held.means || g === 0 ? '0' : signed2(Q.means[f]), held.means]);
    if (held.loadings.length) rows.push(['variance', held.variances || g === 0 ? '1' : f2(Q.variances[f]), held.variances]);
    rows.forEach(([word, value, same], k) => {
      over += T(o.cx + G.rx + G.side, o.cy + (k - (rows.length - 1) / 2) * (G.lh + 3), `${word} <tspan font-weight="600" fill="${same ? INK : TONES[g]}">${value}</tspan>`, { z: G.lab, c: MUTED });
    });
  });
  return under + over;
}

const trustedModels = (result, state) => FACTORS.map(({ key }) => result.trusted[state[key]]);
const shown = (result, { part, step, free, matter: kept }) => result.models[part === 1 ? 'both' : part === 2 ? DRAWN[step] || step : part === 3 ? free : kept];
const omnibus = ({ part, step }) => part === 2 && step === 'matrices';

function halves(label) {
  const middle = label.length / 2;
  const at = [...label].map((letter, k) => (letter === ' ' ? k : -1)).filter((k) => k > 0);
  const cut = at.reduce((best, k) => (Math.abs(k - middle) < Math.abs(best - middle) ? k : best));
  return [label.slice(0, cut), label.slice(cut + 1)];
}

function matrix(result, size) {
  const G = GEOMETRY[size];
  const cw = (G.W - G.left - 4) / 9;
  const top = 46;
  const rh = 64;
  const X = (j) => G.left + (j + 0.5) * cw;
  const Y = (i) => top + (i + 0.5) * rh;
  let s = LN(0, top, G.left + cw, top, RULE);
  TESTS.forEach(({ label }, i) => {
    const rows = size === 'wide' || label.length < 20 ? [label] : halves(label);
    s += T(0, Y(i), String(i + 1), { z: G.cell, c: MUTED });
    rows.forEach((row, k) => {
      s += T(22, Y(i) + (k - (rows.length - 1) / 2) * (G.cell + 3), row, { z: G.cell });
    });
    s += T(X(i), top - 20, String(i + 1), { a: 'middle', z: G.cell, c: MUTED });
    s += LN(0, top + (i + 1) * rh, G.left + (i + 1) * cw, top + (i + 1) * rh, RULE);
    for (let j = 0; j <= i; j += 1) {
      if (i === j) s += `<rect x="${r1(X(j) - cw / 2 + 7)}" y="${top + i * rh + 7}" width="${r1(cw - 14)}" height="${rh - 14}" fill="none" stroke="${INK}" stroke-width="1.5"></rect>`;
      result.matrices.forEach((cov, g) => {
        s += T(X(j), Y(i) + (g === 0 ? -11 : 11), f2(cov[i][j]), { a: 'middle', z: G.cell, w: 600, c: TONES[g] });
      });
    }
  });
  const [first, second] = result.schools;
  const name = (school, g) => `<tspan font-weight="700" fill="${TONES[g]}">${school.name}</tspan>`;
  [`${name(first, 0)} is the upper number in each cell,`, `${name(second, 1)} the lower.`, 'A boxed cell holds a test’s variance.', 'The other cells hold the covariance of two tests.'].forEach((row, k) => {
    s += T(G.left + 4.3 * cw, top + 22 + k * 24 + (k > 1 ? 10 : 0), row, { z: G.cell });
  });
  return SVG(size, G.W, G.H, `The variances and covariances of the nine tests in ${first.name} and in ${second.name}`, s);
}

export function diagram(result, state) {
  if (omnibus(state)) return twice((size) => matrix(result, size));
  const trusting = state.part === 4;
  const models = trusting ? trustedModels(result, state) : FACTORS.map(() => shown(result, state));
  const label = trusting ? `Path diagram of the two schools with one trusted test for each ability, ${FACTORS.map(({ key }, f) => TESTS[3 * f + state[key]].label).join(', ')}` : `Path diagram of the two schools, ${result.schools[0].name} above the tests and ${result.schools[1].name} below`;
  return twice((size) => {
    const G = GEOMETRY[size];
    const cx = centers(G);
    const outline = state.part === 1 ? `<rect x="${r1(cx[state.test] - G.BW / 2 - 4)}" y="${G.BT - 4}" width="${G.BW + 8}" height="${G.BH + 8}" fill="none" stroke="${DEEP}" stroke-width="3"></rect>` : '';
    const drawn = arcs(G, models[0]) + sideLabels(G, result.schools) + models.map((model, f) => block(G, f, model, trusting)).join('') + outline;
    return SVG(size, G.W, G.H, label, drawn);
  });
}

export function legend(result, state) {
  if (omnibus(state)) return 'The scores are counted in standard deviations, so a variance near 1 is the usual spread of a test.';
  if (state.part === 2 && state.step === 'fit') return 'Each school is fitted on its own here, so every number is the school’s own.';
  const { held } = state.part === 4 ? result.trusted[0] : shown(result, state);
  const [first] = result.schools;
  const colors = 'Black numbers are held equal in the two schools. Colored numbers are each school’s own.';
  if (held.intercepts.length) return `${colors} Beside each ability are its average and its variance. ${first.name}’s are set at 0 and 1.`;
  if (held.loadings.length) return `${colors} Beside each ability is its variance. ${first.name}’s is set at 1.`;
  return colors;
}
