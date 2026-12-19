import { chiSquare } from './distributions.js';
import { cdf, quantile } from './normal.js';

const LOZENGES = 2;
const ADDITION = 6;
const PLACE = { loading: 'loadings', intercept: 'intercepts', error: 'errors', mean: 'means' };

const zeros = (r, c) => Array.from({ length: r }, () => new Array(c).fill(0));
const multiply = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((sum, v, k) => sum + v * b[k][j], 0)));
const trace = (a, b) => a.reduce((sum, row, i) => sum + row.reduce((s, v, j) => s + v * b[i][j], 0), 0);
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const apply = (a, v) => a.map((row) => dot(row, v));
const total = (values) => values.reduce((sum, v) => sum + v, 0);
const average = (values, weights) => dot(values, weights) / total(weights);

function cholesky(a) {
  const n = a.length;
  const l = zeros(n, n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = a[i][j];
      for (let k = 0; k < j; k++) sum -= l[i][k] * l[j][k];
      if (i === j) {
        if (sum <= 0) return null;
        l[i][i] = Math.sqrt(sum);
      } else l[i][j] = sum / l[j][j];
    }
  }
  return l;
}

function inverse(a) {
  const l = cholesky(a);
  if (!l) return null;
  const n = a.length;
  const inv = zeros(n, n);
  for (let col = 0; col < n; col++) {
    const y = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let sum = i === col ? 1 : 0;
      for (let k = 0; k < i; k++) sum -= l[i][k] * y[k];
      y[i] = sum / l[i][i];
    }
    for (let i = n - 1; i >= 0; i--) {
      let sum = y[i];
      for (let k = i + 1; k < n; k++) sum -= l[k][i] * inv[k][col];
      inv[i][col] = sum / l[i][i];
    }
  }
  return { inv, logDet: 2 * l.reduce((sum, row, i) => sum + Math.log(row[i]), 0) };
}

function moments(schools) {
  const people = schools.map((school) => school.people);
  const tests = schools[0].means.map((_, i) => i);
  const center = tests.map((i) => average(schools.map((school) => school.means[i]), people));
  const unit = tests.map((i) => average(schools.map((school) => school.deviations[i]), people.map((n) => n - 1)));
  return schools.map(({ people: n, means, deviations, correlations }) => {
    const cov = correlations.map((row, i) => row.map((r, j) => (r * deviations[i] * deviations[j] * (n - 1)) / (n * unit[i] * unit[j])));
    return { n, mean: means.map((m, i) => (m - center[i]) / unit[i]), cov, logDet: inverse(cov).logDet };
  });
}

function specify(home, { loadings = [], intercepts = [], errors = [], variances = false, covariances = false, means = false }) {
  const factors = Math.max(...home) + 1;
  const pairs = Array.from({ length: factors }, (_, a) => Array.from({ length: factors - a - 1 }, (__, k) => [a, a + 1 + k])).flat();
  const each = (kind, held) => home.flatMap((_, i) => (held.includes(i) ? [{ kind, i, groups: [0, 1] }] : [0, 1].map((g) => ({ kind, i, groups: [g] }))));
  const second = (kind) => Array.from({ length: factors }, (_, i) => ({ kind, i, groups: [1] }));
  return {
    home,
    factors,
    pairs,
    held: { loadings, intercepts, errors, variances, covariances, means },
    params: [
      ...each('loading', loadings),
      ...each('intercept', intercepts),
      ...each('error', errors),
      ...(covariances ? [[0, 1]] : [[0], [1]]).flatMap((groups) => pairs.map((_, i) => ({ kind: 'covariance', i, groups }))),
      ...(loadings.length && !variances ? second('variance') : []),
      ...(intercepts.length && !means ? second('mean') : []),
    ],
  };
}

function build({ home, factors, pairs, params }, theta) {
  const groups = [0, 1].map(() => ({
    loadings: new Array(home.length).fill(0),
    intercepts: new Array(home.length).fill(0),
    errors: new Array(home.length).fill(0),
    means: new Array(factors).fill(0),
    psi: Array.from({ length: factors }, (_, a) => Array.from({ length: factors }, (__, b) => (a === b ? 1 : 0))),
  }));
  params.forEach((param, k) => {
    for (const g of param.groups) {
      const group = groups[g];
      if (param.kind === 'variance') group.psi[param.i][param.i] = theta[k];
      else if (param.kind === 'covariance') {
        const [a, b] = pairs[param.i];
        group.psi[a][b] = group.psi[b][a] = theta[k];
      } else group[PLACE[param.kind]][param.i] = theta[k];
    }
  });
  return groups;
}

function implied(home, { loadings, intercepts, errors, means, psi }) {
  return {
    mean: home.map((f, i) => intercepts[i] + loadings[i] * means[f]),
    cov: home.map((f, i) => home.map((h, j) => loadings[i] * loadings[j] * psi[f][h] + (i === j ? errors[i] : 0))),
  };
}

function slopes({ home, pairs }, { loadings, means, psi }, param) {
  const p = home.length;
  const mean = new Array(p).fill(0);
  const cov = zeros(p, p);
  const between = (a, b) => {
    home.forEach((f, i) => {
      home.forEach((h, j) => {
        if ((f === a && h === b) || (f === b && h === a)) cov[i][j] = loadings[i] * loadings[j];
      });
    });
  };
  if (param.kind === 'loading') {
    const f = home[param.i];
    mean[param.i] = means[f];
    for (let j = 0; j < p; j++) {
      const v = loadings[j] * psi[f][home[j]];
      cov[param.i][j] += v;
      cov[j][param.i] += v;
    }
  } else if (param.kind === 'intercept') mean[param.i] = 1;
  else if (param.kind === 'error') cov[param.i][param.i] = 1;
  else if (param.kind === 'mean') {
    home.forEach((f, i) => {
      if (f === param.i) mean[i] = loadings[i];
    });
  } else if (param.kind === 'variance') between(param.i, param.i);
  else between(...pairs[param.i]);
  return { mean, cov };
}

function part(sample, { mean, cov }) {
  const result = inverse(cov);
  if (!result) return Infinity;
  const gap = sample.mean.map((m, i) => m - mean[i]);
  return sample.n * (result.logDet + trace(sample.cov, result.inv) - sample.logDet - mean.length + dot(gap, apply(result.inv, gap)));
}

function misfit(model, data, theta) {
  const groups = build(model, theta);
  return total(data.map((sample, g) => part(sample, implied(model.home, groups[g]))));
}

function scoring(model, data, theta) {
  const groups = build(model, theta);
  const count = model.params.length;
  const gradient = new Array(count).fill(0);
  const information = zeros(count, count);
  data.forEach((sample, g) => {
    const { mean, cov } = implied(model.home, groups[g]);
    const { inv } = inverse(cov);
    const gap = sample.mean.map((m, i) => m - mean[i]);
    const pull = apply(inv, gap);
    const miss = cov.map((row, i) => row.map((v, j) => v - sample.cov[i][j] - gap[i] * gap[j]));
    const w = multiply(multiply(inv, miss), inv);
    const own = model.params.map((param, k) => ({ param, k })).filter(({ param }) => param.groups.includes(g));
    const d = own.map(({ param }) => slopes(model, groups[g], param));
    const scaled = d.map((slope) => ({ mean: apply(inv, slope.mean), cov: multiply(multiply(inv, slope.cov), inv) }));
    own.forEach(({ k }, a) => {
      gradient[k] += sample.n * (trace(w, d[a].cov) - 2 * dot(pull, d[a].mean));
      own.forEach(({ k: l }, b) => {
        information[k][l] += sample.n * (trace(scaled[a].cov, d[b].cov) + 2 * dot(scaled[a].mean, d[b].mean));
      });
    });
  });
  return { gradient, information };
}

function begin(param, data) {
  const people = param.groups.map((g) => data[g].n);
  if (param.kind === 'loading') return 0.7;
  if (param.kind === 'intercept') return average(param.groups.map((g) => data[g].mean[param.i]), people);
  if (param.kind === 'error') return 0.5 * average(param.groups.map((g) => data[g].cov[param.i][param.i]), people);
  if (param.kind === 'variance') return 1;
  return 0;
}

function solve(model, data) {
  let theta = model.params.map((param) => begin(param, data));
  let chisq = misfit(model, data, theta);
  for (let iteration = 0; iteration < 500; iteration++) {
    const { gradient, information } = scoring(model, data, theta);
    const step = apply(inverse(information).inv, gradient);
    let size = 1;
    let next;
    let value;
    for (let tries = 0; tries < 40; tries++) {
      next = theta.map((v, k) => v - size * step[k]);
      value = misfit(model, data, next);
      if (value <= chisq + 1e-10) break;
      size /= 2;
    }
    const change = Math.max(...next.map((v, k) => Math.abs(v - theta[k])));
    const done = Math.abs(chisq - value) < 1e-10 && change < 1e-9;
    theta = next;
    chisq = value;
    if (done) break;
  }
  return { model, theta, chisq };
}

function carry(from, to) {
  return to.model.params.map((param) => from.theta[from.model.params.findIndex((other) => other.kind === param.kind && other.i === param.i && other.groups.includes(param.groups[0]))]);
}

function scoreTest(solution, data, i) {
  const { home, held } = solution.model;
  const wider = { model: specify(home, { ...held, intercepts: held.intercepts.filter((test) => test !== i) }) };
  const { gradient, information } = scoring(wider.model, data, carry(solution, wider));
  return dot(gradient, apply(inverse(information).inv, gradient)) / 2;
}

function effect(reference, focal, mean, variance) {
  const a = reference.intercept - focal.intercept;
  const b = reference.loading - focal.loading;
  const signed = a + b * mean;
  return { signed, size: Math.sqrt(signed * signed + b * b * variance) };
}

const bare = (sample) => sample.n * (total(sample.cov.map((row, i) => Math.log(row[i]))) - sample.logDet);

function indices(chisq, df, base, people, groups) {
  return {
    chisq,
    df,
    p: 1 - chiSquare(df).cdf(chisq),
    cfi: 1 - Math.max(chisq - df, 0) / Math.max(base.chisq - base.df, chisq - df, 0),
    rmsea: Math.sqrt((Math.max(chisq - df, 0) / (df * people)) * groups),
  };
}

function residual(sample, { mean, cov }, withMeans) {
  const p = mean.length;
  let squares = 0;
  for (let i = 0; i < p; i++) {
    if (withMeans) squares += (sample.mean[i] - mean[i]) ** 2 / sample.cov[i][i];
    for (let j = 0; j <= i; j++) squares += (sample.cov[i][j] - cov[i][j]) ** 2 / (sample.cov[i][i] * sample.cov[j][j]);
  }
  return Math.sqrt(squares / ((withMeans ? p : 0) + (p * (p + 1)) / 2));
}

function alone({ model, theta }, data) {
  const p = model.home.length;
  const groups = build(model, theta);
  return data.map((sample, g) => {
    const fitted = implied(model.home, groups[g]);
    const own = model.params.filter((param) => param.groups.includes(g)).length;
    return { ...indices(part(sample, fitted), p + (p * (p + 1)) / 2 - own, { chisq: bare(sample), df: (p * (p - 1)) / 2 }, sample.n, 1), srmr: residual(sample, fitted, false) };
  });
}

function whole(data) {
  const p = data[0].mean.length;
  const people = data.map((sample) => sample.n);
  const pooled = data[0].cov.map((row, i) => row.map((_, j) => average(data.map((sample) => sample.cov[i][j]), people)));
  const chisq = total(data.map((sample) => sample.n * (inverse(pooled).logDet - sample.logDet)));
  const df = ((data.length - 1) * p * (p + 1)) / 2;
  return { chisq, df, p: 1 - chiSquare(df).cdf(chisq), limit: chiSquare(df).quantile(0.95) };
}

function describe(solution, data, base) {
  const { model, theta, chisq } = solution;
  const { home, pairs, held, params } = model;
  const p = home.length;
  const people = total(data.map((sample) => sample.n));
  const df = data.length * (p + (p * (p + 1)) / 2) - params.length;
  const groups = build(model, theta);
  const spread = inverse(scoring(model, data, theta).information).inv;
  const srmr = average(
    data.map((sample, g) => residual(sample, implied(home, groups[g]), true)),
    data.map((sample) => sample.n),
  );
  const schools = groups.map(({ loadings, intercepts, errors, means, psi }) => ({
    loadings,
    intercepts,
    errors,
    means,
    variances: psi.map((row, f) => row[f]),
    correlations: pairs.map(([a, b]) => psi[a][b] / Math.sqrt(psi[a][a] * psi[b][b])),
  }));
  const result = { held, ...indices(chisq, df, base, people, data.length), srmr, schools };
  if (held.intercepts.length && !held.means) {
    const reach = quantile(0.975);
    result.differences = schools[1].means.map((value, f) => {
      const k = params.findIndex((param) => param.kind === 'mean' && param.i === f);
      const se = Math.sqrt(2 * spread[k][k]);
      return { value, low: value - reach * se, high: value + reach * se, p: 2 * cdf(-Math.abs(value / se)) };
    });
    result.gaps = home.map((f, i) => {
      const [reference, focal] = schools.map((school) => ({ intercept: school.intercepts[i], loading: school.loadings[i] }));
      return effect(reference, focal, schools[1].means[f], schools[1].variances[f]);
    });
  }
  return result;
}

function rise(from, to) {
  const chisq = to.chisq - from.chisq;
  const df = to.df - from.df;
  return { chisq, df, p: 1 - chiSquare(df).cdf(chisq), limit: chiSquare(df).quantile(0.95) };
}

export function analyze(schools, home) {
  const data = moments(schools);
  const p = home.length;
  const tests = home.map((_, i) => i);
  const base = { chisq: total(data.map(bare)), df: (data.length * p * (p - 1)) / 2 };
  const run = (held) => describe(solve(specify(home, held), data), data, base);
  const searched = (held) => {
    const solution = solve(specify(home, held), data);
    const model = describe(solution, data, base);
    return { ...model, rise: rise(loadings, model), scores: tests.map((i) => (held.intercepts.includes(i) ? scoreTest(solution, data, i) : null)) };
  };
  const first = solve(specify(home, {}), data);
  const pattern = describe(first, data, base);
  const loadings = run({ loadings: tests });
  const intercepts = searched({ loadings: tests, intercepts: tests });
  const strict = { loadings: tests, intercepts: tests, errors: tests };
  const errors = run(strict);
  const variances = run({ ...strict, variances: true });
  const covariances = run({ ...strict, variances: true, covariances: true });
  const means = run({ ...strict, variances: true, covariances: true, means: true });
  const trusted = [0, 1, 2].map((k) => {
    const kept = tests.filter((i) => home.slice(0, i).filter((f) => f === home[i]).length === k);
    return run({ loadings: kept, intercepts: kept });
  });
  return {
    schools: schools.map(({ name, people }) => ({ name, people })),
    limit: chiSquare(1).quantile(0.95),
    matrices: data.map((sample) => sample.cov),
    alone: alone(first, data),
    whole: whole(data),
    models: {
      pattern,
      loadings: { ...loadings, rise: rise(pattern, loadings) },
      intercepts,
      errors: { ...errors, rise: rise(intercepts, errors) },
      variances: { ...variances, rise: rise(errors, variances) },
      covariances: { ...covariances, rise: rise(variances, covariances) },
      means: { ...means, rise: rise(covariances, means) },
      lozenges: searched({ loadings: tests, intercepts: tests.filter((i) => i !== LOZENGES) }),
      addition: searched({ loadings: tests, intercepts: tests.filter((i) => i !== ADDITION) }),
      both: searched({ loadings: tests, intercepts: tests.filter((i) => i !== LOZENGES && i !== ADDITION) }),
    },
    trusted,
  };
}

export function shrink(result, digits = 6) {
  const round = (x) => (typeof x === 'number' && !Number.isInteger(x) ? Number(x.toFixed(digits)) : Array.isArray(x) ? x.map(round) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, round(v)])) : x);
  return round(result);
}
