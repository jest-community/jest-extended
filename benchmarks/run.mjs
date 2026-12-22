import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
// eslint-disable-next-line import/extensions -- Node ESM requires explicit file extensions
import { buildCases, checkCoverage, LARGE_EXPECTED, LARGE_SIZE, SMALL_EXPECTED, SMALL_SIZE } from './cases.mjs';

const require = createRequire(import.meta.url);

const COMMENT_MARKER = '<!-- jest-extended-benchmark-report -->';
const ROUNDS = 5;

function parseArgs(argv) {
  const opts = {
    dist: 'dist',
    compare: null,
    filter: null,
    output: null,
    ifChanged: false,
    checkCoverage: false,
    json: false,
    markdown: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dist' || arg === '--head') {
      opts.dist = argv[++i];
    } else if (arg === '--compare') {
      opts.compare = argv[++i];
    } else if (arg === '--filter') {
      opts.filter = argv[++i]
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    } else if (arg === '--output') {
      opts.output = argv[++i];
    } else if (arg === '--if-changed') {
      opts.ifChanged = true;
    } else if (arg === '--check-coverage') {
      opts.checkCoverage = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--markdown') {
      opts.markdown = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

function loadEnvironment(distDir) {
  const resolvedDist = path.resolve(distDir);
  const matchers = require(path.join(resolvedDist, 'matchers'));
  const { equals, iterableEquality } = require('@jest/expect-utils');
  const matcherUtils = require('jest-matcher-utils');
  const ctx = {
    equals,
    customTesters: [],
    isNot: false,
    utils: {
      ...matcherUtils,
      iterableEquality,
    },
  };
  return { matchers, ctx };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function calibrateSync(fn, targetMs = 15, maxIters = 30000) {
  const t0 = performance.now();
  fn();
  const singleMs = performance.now() - t0;
  if (singleMs >= targetMs) {
    return 1;
  }
  return Math.min(maxIters, Math.max(5, Math.floor(targetMs / Math.max(singleMs, 0.001))));
}

function measureSyncRound(fn, iters) {
  const t0 = performance.now();
  for (let i = 0; i < iters; i++) fn();
  return ((performance.now() - t0) * 1000) / iters;
}

async function measureAsyncRound(fn, iters = 100) {
  const t0 = performance.now();
  for (let i = 0; i < iters; i++) await fn();
  return ((performance.now() - t0) * 1000) / iters;
}

async function measureSingle(fn, isAsync) {
  if (isAsync) {
    await fn();
    const samples = [];
    for (let r = 0; r < ROUNDS; r++) samples.push(await measureAsyncRound(fn));
    return median(samples);
  }
  const iters = calibrateSync(fn);
  const samples = [];
  for (let r = 0; r < ROUNDS; r++) samples.push(measureSyncRound(fn, iters));
  return median(samples);
}

async function measureInterleaved(fnBase, fnHead, isAsync) {
  if (isAsync) {
    await fnBase();
    await fnHead();
    const baseSamples = [];
    const headSamples = [];
    for (let r = 0; r < ROUNDS; r++) {
      if (r % 2 === 0) {
        baseSamples.push(await measureAsyncRound(fnBase));
        headSamples.push(await measureAsyncRound(fnHead));
      } else {
        headSamples.push(await measureAsyncRound(fnHead));
        baseSamples.push(await measureAsyncRound(fnBase));
      }
    }
    return { baseUs: median(baseSamples), headUs: median(headSamples) };
  }

  const iters = Math.min(calibrateSync(fnBase), calibrateSync(fnHead));
  const baseSamples = [];
  const headSamples = [];
  for (let r = 0; r < ROUNDS; r++) {
    if (r % 2 === 0) {
      baseSamples.push(measureSyncRound(fnBase, iters));
      headSamples.push(measureSyncRound(fnHead, iters));
    } else {
      headSamples.push(measureSyncRound(fnHead, iters));
      baseSamples.push(measureSyncRound(fnBase, iters));
    }
  }
  return { baseUs: median(baseSamples), headUs: median(headSamples) };
}

function formatUs(us) {
  if (us === null || us === undefined) return '—';
  if (us >= 1000) return `${(us / 1000).toFixed(3)} ms`;
  return `${us.toFixed(2)} µs`;
}

function formatDelta(baseUs, headUs) {
  if (baseUs === null || headUs === null) return '—';
  const pct = ((headUs - baseUs) / Math.max(baseUs, 0.001)) * 100;
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

function computeRatio(smallUs, largeUs) {
  if (largeUs === null || smallUs === null) return null;
  return largeUs / Math.max(smallUs, 0.01);
}

function detectRegression(entry) {
  const flags = [];
  const smallPct = ((entry.small.headUs - entry.small.baseUs) / Math.max(entry.small.baseUs, 0.001)) * 100;
  const smallDeltaUs = entry.small.headUs - entry.small.baseUs;

  if (entry.large) {
    const pct = ((entry.large.headUs - entry.large.baseUs) / Math.max(entry.large.baseUs, 0.001)) * 100;
    const deltaUs = entry.large.headUs - entry.large.baseUs;
    if (pct > 25 && deltaUs > 500) {
      flags.push(`Large +${pct.toFixed(0)}% (+${formatUs(deltaUs)})`);
    }
    if (
      entry.baseRatio !== null &&
      entry.headRatio !== null &&
      entry.headRatio / Math.max(entry.baseRatio, 1) > 2 &&
      entry.large.headUs > 500
    ) {
      flags.push(`Scaling ${entry.baseRatio.toFixed(0)}× → ${entry.headRatio.toFixed(0)}×`);
    }
    if (smallPct > 50 && smallDeltaUs > 5) {
      flags.push(`Small +${smallPct.toFixed(0)}% (+${formatUs(smallDeltaUs)})`);
    }
  } else if (smallPct > 25 && smallDeltaUs > 5) {
    flags.push(`Small +${smallPct.toFixed(0)}% (+${formatUs(smallDeltaUs)})`);
  }
  return flags;
}

function parseDurationUs(text) {
  const trimmed = text.trim();
  if (trimmed === '—') return null;
  const match = trimmed.match(/^([\d.]+)\s*(ms|µs)$/);
  if (!match) return null;
  const value = Number(match[1]);
  return match[2] === 'ms' ? value * 1000 : value;
}

function parseResultsMarkdown(markdown) {
  const headerMatch = markdown.match(/Generated on Node\.js `v(\d+)\.[^`]+` \(`([^`]+)`\)/);
  const matchers = new Map();
  let inFullSection = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (
      line.startsWith('## Collection, Object, String & Mock Matchers') ||
      line.startsWith('## Scalar, Type, Date, Function & Promise Matchers')
    ) {
      inFullSection = true;
      continue;
    }
    if (line.startsWith('## ')) {
      inFullSection = false;
      continue;
    }
    if (!inFullSection || !line.startsWith('| `')) continue;

    const cols = line
      .split('|')
      .slice(1, -1)
      .map(c => c.trim());
    const nameMatch = cols[0]?.match(/^`([^`]+)`$/);
    if (!nameMatch) continue;
    const smallUs = parseDurationUs(cols[2] ?? '');
    const largeUs = cols.length >= 4 ? parseDurationUs(cols[3] ?? '') : null;
    matchers.set(nameMatch[1], { smallUs, largeUs });
  }

  return {
    nodeMajor: headerMatch ? headerMatch[1] : null,
    platform: headerMatch ? headerMatch[2] : null,
    matchers,
  };
}

function findMeaningfulChanges(previousMarkdown, results) {
  const prev = parseResultsMarkdown(previousMarkdown);
  const reasons = [];
  const currentNodeMajor = process.versions.node.split('.')[0];
  const currentPlatform = `${process.platform}-${process.arch}`;

  if (prev.nodeMajor !== currentNodeMajor || prev.platform !== currentPlatform) {
    reasons.push(
      `environment changed (Node v${prev.nodeMajor} ${prev.platform} → Node v${currentNodeMajor} ${currentPlatform})`,
    );
  }

  const nextNames = new Set(results.map(r => r.name));
  const added = results.filter(r => !prev.matchers.has(r.name)).map(r => r.name);
  const removed = [...prev.matchers.keys()].filter(name => !nextNames.has(name));
  if (added.length > 0) reasons.push(`added matchers: ${added.join(', ')}`);
  if (removed.length > 0) reasons.push(`removed matchers: ${removed.join(', ')}`);

  const shifted = [];
  for (const r of results) {
    const p = prev.matchers.get(r.name);
    if (!p) continue;
    if (r.largeUs !== null && p.largeUs !== null) {
      const delta = Math.abs(r.largeUs - p.largeUs);
      const pct = (delta / Math.max(p.largeUs, 0.001)) * 100;
      if (pct >= 40 && delta >= 1000) {
        shifted.push(`${r.name} (Large ${formatDelta(p.largeUs, r.largeUs)})`);
      }
    } else if (r.smallUs !== null && p.smallUs !== null) {
      const delta = Math.abs(r.smallUs - p.smallUs);
      const pct = (delta / Math.max(p.smallUs, 0.001)) * 100;
      if (pct >= 50 && delta >= 25) {
        shifted.push(`${r.name} (Small ${formatDelta(p.smallUs, r.smallUs)})`);
      }
    }
  }
  if (shifted.length > 0) {
    reasons.push(`timing changes beyond jitter threshold: ${shifted.join(', ')}`);
  }

  return reasons;
}

function writeOutput(content, outputPath) {
  if (outputPath) {
    const resolved = path.resolve(outputPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, `${content}\n`, 'utf8');
  } else {
    console.log(content);
  }
}

function renderSingleMarkdown(results, totalMatchers) {
  const withLarge = results.filter(r => r.largeUs !== null).sort((a, b) => b.largeUs - a.largeUs);
  const scalar = results.filter(r => r.largeUs === null).sort((a, b) => b.smallUs - a.smallUs);
  const candidates = withLarge.filter(r => r.largeUs >= 500 || (r.ratio !== null && r.ratio >= 100));

  const uniqueMatchers = new Set(results.map(r => r.matcher ?? r.name)).size;
  const caseSummary =
    results.length !== uniqueMatchers
      ? `${uniqueMatchers}/${totalMatchers} matchers (${results.length} cases)`
      : `${uniqueMatchers}/${totalMatchers} matchers`;

  const lines = [
    '# Matcher Benchmark Results',
    '',
    `Generated on Node.js \`${process.version}\` (\`${process.platform}-${process.arch}\`) — ${caseSummary}, median of ${ROUNDS} rounds (Small: \`N=${SMALL_SIZE}, M=${SMALL_EXPECTED}\`, Large: \`N=${LARGE_SIZE}, M=${LARGE_EXPECTED}\`).`,
    '',
  ];

  if (candidates.length > 0) {
    lines.push('## Top Optimization Candidates');
    lines.push('');
    lines.push('Matchers with `Large >= 0.5 ms` or `Large / Small >= 100×`:');
    lines.push('');
    lines.push('| Matcher | Category | Small | Large | Large / Small |');
    lines.push('| --- | --- | ---: | ---: | ---: |');
    for (const r of candidates) {
      const ratio = r.ratio !== null ? `${r.ratio.toFixed(0)}×` : '—';
      lines.push(`| \`${r.name}\` | ${r.category} | ${formatUs(r.smallUs)} | ${formatUs(r.largeUs)} | ${ratio} |`);
    }
    lines.push('');
  }

  if (withLarge.length > 0) {
    lines.push('## Collection, Object, String & Mock Matchers');
    lines.push('');
    lines.push('| Matcher | Category | Small | Large | Large / Small |');
    lines.push('| --- | --- | ---: | ---: | ---: |');
    for (const r of withLarge) {
      const ratio = r.ratio !== null ? `${r.ratio.toFixed(0)}×` : '—';
      lines.push(`| \`${r.name}\` | ${r.category} | ${formatUs(r.smallUs)} | ${formatUs(r.largeUs)} | ${ratio} |`);
    }
    lines.push('');
  }

  if (scalar.length > 0) {
    lines.push('## Scalar, Type, Date, Function & Promise Matchers');
    lines.push('');
    lines.push('| Matcher | Category | Small |');
    lines.push('| --- | --- | ---: |');
    for (const r of scalar) {
      lines.push(`| \`${r.name}\` | ${r.category} | ${formatUs(r.smallUs)} |`);
    }
  }

  return lines.join('\n');
}

function renderCompareMarkdown(compared, added) {
  const lines = [
    COMMENT_MARKER,
    '### Matcher Benchmark Report',
    `Interleaved same-runner A/B (median of ${ROUNDS} rounds; Small \`N=${SMALL_SIZE}, M=${SMALL_EXPECTED}\`, Large \`N=${LARGE_SIZE}, M=${LARGE_EXPECTED}\`).`,
    '',
  ];

  const warnings = [];

  if (compared.length > 0) {
    lines.push('#### Modified Matchers');
    lines.push('');
    lines.push('| Matcher | Small (base → head) | Δ Small | Large (base → head) | Δ Large | Scaling (L/S) | Status |');
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | --- |');

    const sorted = [...compared].sort(
      (a, b) => (b.large?.headUs ?? b.small.headUs) - (a.large?.headUs ?? a.small.headUs),
    );
    for (const c of sorted) {
      const smallCol = `${formatUs(c.small.baseUs)} → ${formatUs(c.small.headUs)}`;
      const smallDelta = formatDelta(c.small.baseUs, c.small.headUs);
      const largeCol = c.large ? `${formatUs(c.large.baseUs)} → ${formatUs(c.large.headUs)}` : '—';
      const largeDelta = c.large ? formatDelta(c.large.baseUs, c.large.headUs) : '—';
      const ratioCol =
        c.baseRatio !== null && c.headRatio !== null ? `${c.baseRatio.toFixed(0)}× → ${c.headRatio.toFixed(0)}×` : '—';
      const status = c.flags.length > 0 ? `⚠️ ${c.flags.join('; ')}` : '✅';
      if (c.flags.length > 0) warnings.push(`\`${c.name}\`: ${c.flags.join('; ')}`);
      lines.push(
        `| \`${c.name}\` | ${smallCol} | ${smallDelta} | ${largeCol} | ${largeDelta} | ${ratioCol} | ${status} |`,
      );
    }
    lines.push('');
  }

  if (added.length > 0) {
    lines.push('#### Newly Added Matchers');
    lines.push('');
    lines.push('| Matcher | Category | Small | Large | Scaling (L/S) | Category Rank | Status |');
    lines.push('| --- | --- | ---: | ---: | ---: | --- | --- |');
    for (const a of added) {
      const ratioCol = a.ratio !== null ? `${a.ratio.toFixed(0)}×` : '—';
      const rankCol = `#${a.categoryRank}/${a.categoryCount} (median ${formatUs(a.categoryMedianUs)})`;
      const status = a.flags.length > 0 ? `⚠️ ${a.flags.join('; ')}` : '✅';
      if (a.flags.length > 0) warnings.push(`New matcher \`${a.name}\`: ${a.flags.join('; ')}`);
      lines.push(
        `| \`${a.name}\` | ${a.category} | ${formatUs(a.smallUs)} | ${formatUs(a.largeUs)} | ${ratioCol} | ${rankCol} | ${status} |`,
      );
    }
    lines.push('');
  }

  if (warnings.length > 0) {
    lines.push('> [!WARNING]');
    lines.push('> Advisory performance flags (review to confirm acceptable):');
    for (const w of warnings) lines.push(`> - ${w}`);
  } else {
    lines.push('No significant performance regressions or outliers detected.');
  }

  return lines.join('\n');
}

async function runCheckCoverage(distDir) {
  const { matchers, ctx } = loadEnvironment(distDir);
  const cases = buildCases(matchers, ctx);
  const { total, missing, extra } = checkCoverage(matchers, cases);

  if (missing.length > 0 || extra.length > 0) {
    if (missing.length > 0) {
      console.error(`Missing benchmark cases for exported matchers: ${missing.join(', ')}`);
    }
    if (extra.length > 0) {
      console.error(`Stale benchmark cases for non-existent matchers: ${extra.join(', ')}`);
    }
    process.exitCode = 1;
    return;
  }

  for (const c of cases) {
    const smallRes = c.async ? await c.small() : c.small();
    if (typeof smallRes?.pass !== 'boolean') {
      throw new Error(`Benchmark case "${c.name}" (small) did not return a matcher result`);
    }
    if (c.large) {
      const largeRes = c.async ? await c.large() : c.large();
      if (typeof largeRes?.pass !== 'boolean') {
        throw new Error(`Benchmark case "${c.name}" (large) did not return a matcher result`);
      }
    }
  }

  console.log(`Benchmark coverage OK: ${total}/${total} exported matchers covered and verified.`);
}

async function runSingle(opts) {
  const { matchers, ctx } = loadEnvironment(opts.dist);
  const allCases = buildCases(matchers, ctx);
  const { total, missing } = checkCoverage(matchers, allCases);
  if (missing.length > 0) {
    throw new Error(`Missing benchmark cases for: ${missing.join(', ')}`);
  }

  const filterSet = opts.filter ? new Set(opts.filter) : null;
  const selected = filterSet
    ? allCases.filter(c => filterSet.has(c.matcher ?? c.name) || filterSet.has(c.name))
    : allCases;

  const results = [];
  for (const c of selected) {
    const smallUs = await measureSingle(c.small, c.async);
    const largeUs = c.large ? await measureSingle(c.large, c.async) : null;
    results.push({
      name: c.name,
      matcher: c.matcher ?? c.name,
      category: c.category,
      smallUs,
      largeUs,
      ratio: computeRatio(smallUs, largeUs),
    });
  }

  if (opts.json) {
    const payload = {
      node: process.version,
      platform: `${process.platform}-${process.arch}`,
      totalMatchers: total,
      results,
    };
    writeOutput(JSON.stringify(payload, null, 2), opts.output);
  } else {
    const rendered = renderSingleMarkdown(results, total);
    if (opts.ifChanged && opts.output && fs.existsSync(path.resolve(opts.output))) {
      const previous = fs.readFileSync(path.resolve(opts.output), 'utf8');
      const reasons = findMeaningfulChanges(previous, results);
      if (reasons.length === 0) {
        console.log(`Skipped updating ${opts.output}: all ${results.length} matchers are within jitter threshold.`);
        return;
      }
      console.log(`Updating ${opts.output}: ${reasons.join('; ')}.`);
    }
    writeOutput(rendered, opts.output);
  }
}

async function runCompare(opts) {
  const headEnv = loadEnvironment(opts.dist);
  const baseEnv = loadEnvironment(opts.compare);

  const headCases = buildCases(headEnv.matchers, headEnv.ctx);
  const { missing } = checkCoverage(headEnv.matchers, headCases);
  if (missing.length > 0) {
    throw new Error(`Missing benchmark cases for: ${missing.join(', ')}`);
  }

  const baseCaseMap = new Map();
  // Base may not have newly added matchers; filter before binding base cases
  const baseCases = buildCases(
    new Proxy(baseEnv.matchers, {
      get(target, prop) {
        return target[prop];
      },
    }),
    baseEnv.ctx,
  );
  for (const c of baseCases) {
    const matcherName = c.matcher ?? c.name;
    if (Object.prototype.hasOwnProperty.call(baseEnv.matchers, matcherName)) {
      baseCaseMap.set(c.name, c);
    }
  }

  const filterSet = opts.filter ? new Set(opts.filter) : null;
  const selected = filterSet
    ? headCases.filter(c => filterSet.has(c.matcher ?? c.name) || filterSet.has(c.name))
    : headCases;

  const compared = [];
  const addedCases = [];

  for (const headCase of selected) {
    const baseCase = baseCaseMap.get(headCase.name);
    if (!baseCase) {
      addedCases.push(headCase);
      continue;
    }

    const small = await measureInterleaved(baseCase.small, headCase.small, headCase.async);
    const large =
      headCase.large && baseCase.large
        ? await measureInterleaved(baseCase.large, headCase.large, headCase.async)
        : null;
    const entry = {
      name: headCase.name,
      category: headCase.category,
      small,
      large,
      baseRatio: computeRatio(small.baseUs, large ? large.baseUs : null),
      headRatio: computeRatio(small.headUs, large ? large.headUs : null),
    };
    entry.flags = detectRegression(entry);
    compared.push(entry);
  }

  const added = [];
  if (addedCases.length > 0) {
    const neededCategories = new Set(addedCases.map(c => c.category));
    const categoryTimings = new Map();

    for (const c of headCases) {
      if (!neededCategories.has(c.category)) continue;
      const smallUs = await measureSingle(c.small, c.async);
      const largeUs = c.large ? await measureSingle(c.large, c.async) : null;
      const list = categoryTimings.get(c.category) ?? [];
      list.push({ name: c.name, smallUs, largeUs, metricUs: largeUs ?? smallUs });
      categoryTimings.set(c.category, list);
    }

    for (const c of addedCases) {
      const peers = categoryTimings.get(c.category);
      const sortedPeers = [...peers].sort((a, b) => a.metricUs - b.metricUs);
      const self = peers.find(p => p.name === c.name);
      const rank = sortedPeers.findIndex(p => p.name === c.name) + 1;
      const categoryMedianUs = median(peers.map(p => p.metricUs));
      const ratio = computeRatio(self.smallUs, self.largeUs);
      const flags = [];
      if (ratio !== null && ratio > 500) {
        flags.push(`High scaling (${ratio.toFixed(0)}× — possible O(N*M))`);
      }
      if (self.largeUs !== null && self.largeUs > categoryMedianUs * 2 && self.largeUs > 500) {
        flags.push(`>2× slower than ${c.category} median`);
      }
      added.push({
        name: c.name,
        category: c.category,
        smallUs: self.smallUs,
        largeUs: self.largeUs,
        ratio,
        categoryRank: rank,
        categoryCount: peers.length,
        categoryMedianUs,
        flags,
      });
    }
  }

  const output = opts.json ? JSON.stringify({ compared, added }, null, 2) : renderCompareMarkdown(compared, added);
  writeOutput(output, opts.output);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.checkCoverage) {
    await runCheckCoverage(opts.dist);
  } else if (opts.compare) {
    await runCompare(opts);
  } else {
    await runSingle(opts);
  }
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
