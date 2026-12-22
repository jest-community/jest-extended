const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');
const PACKAGE_JSON_PATH = path.join(ROOT_DIR, 'package.json');
const CI_WORKFLOW_PATH = path.join(ROOT_DIR, '.github', 'workflows', 'ci.yaml');
const CHANGESET_PATH = path.join(ROOT_DIR, '.changeset', 'update-node-engines.md');

const SCHEDULE_URL = 'https://raw.githubusercontent.com/nodejs/Release/main/schedule.json';
const INDEX_URL = 'https://nodejs.org/dist/index.json';

function parseSemver(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    version: `${match[1]}.${match[2]}.${match[3]}`,
  };
}

function compareSemver(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

function parseEnginesNode(range) {
  const map = new Map();
  for (const match of range.matchAll(/(?:\^|>=)(\d+\.\d+\.\d+)/g)) {
    const parsed = parseSemver(match[1]);
    if (parsed) {
      map.set(parsed.major, parsed);
    }
  }
  return map;
}

function computeNodeSupport(schedule, index, today) {
  const releasedMajors = new Set();
  const firstLtsByMajor = new Map();

  for (const entry of index) {
    const parsed = parseSemver(entry.version);
    if (!parsed) continue;
    releasedMajors.add(parsed.major);

    if (typeof entry.lts === 'string' && entry.lts.length > 0) {
      const existing = firstLtsByMajor.get(parsed.major);
      if (!existing || compareSemver(parsed, existing) < 0) {
        firstLtsByMajor.set(parsed.major, parsed);
      }
    }
  }

  const active = [];
  for (const [key, info] of Object.entries(schedule)) {
    const match = /^v(\d+)$/.exec(key);
    if (!match || !info.start || !info.end) continue;

    const major = Number(match[1]);
    if (info.start <= today && today < info.end && releasedMajors.has(major)) {
      const firstLts = firstLtsByMajor.get(major);
      active.push({
        major,
        minVersion: firstLts ? firstLts.version : `${major}.0.0`,
        isLts: Boolean(firstLts),
        end: info.end,
      });
    }
  }

  active.sort((a, b) => a.major - b.major);

  if (active.length === 0) {
    throw new Error(`No active Node.js versions found for date ${today}`);
  }

  const enginesNode = active.map((line, i) => `${i === active.length - 1 ? '>=' : '^'}${line.minVersion}`).join(' || ');

  const ciMatrix = active.map(line => `${line.major}.x`);

  return { active, enginesNode, ciMatrix };
}

function formatList(items) {
  if (items.length === 1) return String(items[0]);
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function analyzeChanges(currentEnginesNode, computed) {
  const previous = parseEnginesNode(currentEnginesNode);
  const nextByMajor = new Map(computed.active.map(line => [line.major, line]));

  const droppedMajors = [...previous.keys()].filter(major => !nextByMajor.has(major)).sort((a, b) => a - b);
  const addedMajors = computed.active.filter(line => !previous.has(line.major)).map(line => line.major);
  const raisedMinVersions = computed.active.filter(line => {
    const prev = previous.get(line.major);
    const next = parseSemver(line.minVersion);
    return prev && next && compareSemver(next, prev) > 0;
  });

  let bump = 'patch';
  if (droppedMajors.length > 0 || raisedMinVersions.length > 0) {
    bump = 'major';
  } else if (addedMajors.length > 0) {
    bump = 'minor';
  }

  const parts = [];
  if (droppedMajors.length > 0) {
    parts.push(`Drop support for Node ${formatList(droppedMajors)}`);
  }
  if (addedMajors.length > 0) {
    const verb = parts.length > 0 ? 'add' : 'Add';
    parts.push(`${verb} support for Node ${formatList(addedMajors)}`);
  }
  if (parts.length === 0 && raisedMinVersions.length > 0) {
    parts.push(`Require LTS minimum version for Node ${formatList(raisedMinVersions.map(line => line.major))}`);
  }

  const headline = parts.length > 0 ? parts.join(' and ') : 'Update supported Node.js versions';
  const summary = `${headline} (\`${computed.enginesNode}\`)`;

  return { droppedMajors, addedMajors, raisedMinVersions, bump, summary };
}

function updatePackageJsonContent(content, enginesNode) {
  const updated = content.replace(/("engines"\s*:\s*\{\s*"node"\s*:\s*")([^"]+)(")/, `$1${enginesNode}$3`);
  if (updated === content && !content.includes(`"node": "${enginesNode}"`)) {
    throw new Error('Could not locate engines.node in package.json');
  }
  return updated;
}

function updateCiWorkflowContent(content, ciMatrix) {
  const matrixLiteral = `[${ciMatrix.join(', ')}]`;
  let replacements = 0;
  const updated = content.replace(
    /((?:test-node|test-vitest):[\s\S]*?matrix:\s*\n\s*node-version:\s*)\[[^\]]*\]/g,
    (_, prefix) => {
      replacements += 1;
      return `${prefix}${matrixLiteral}`;
    },
  );
  if (replacements !== 2) {
    throw new Error(`Expected to find 2 node-version matrices in ci.yaml, found ${replacements}`);
  }
  return updated;
}

function parseArgs(argv) {
  const args = { check: false, date: null, githubOutput: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check' || arg === '--dry-run') {
      args.check = true;
    } else if (arg === '--date') {
      args.date = argv[++i];
    } else if (arg === '--github-output') {
      args.githubOutput = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'jest-extended-node-engine-sync' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function writeGithubOutput(outputPath, values) {
  const lines = [];
  for (const [key, value] of Object.entries(values)) {
    const text = String(value);
    if (text.includes('\n')) {
      lines.push(`${key}<<EOF`, text, 'EOF');
    } else {
      lines.push(`${key}=${text}`);
    }
  }
  fs.appendFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const today = args.date ?? new Date().toISOString().slice(0, 10);

  const [schedule, index] = await Promise.all([fetchJson(SCHEDULE_URL), fetchJson(INDEX_URL)]);
  const computed = computeNodeSupport(schedule, index, today);

  const packageJsonContent = fs.readFileSync(PACKAGE_JSON_PATH, 'utf8');
  const packageJson = JSON.parse(packageJsonContent);
  const currentEnginesNode = packageJson.engines?.node ?? '';

  const ciWorkflowContent = fs.readFileSync(CI_WORKFLOW_PATH, 'utf8');
  const updatedPackageJson = updatePackageJsonContent(packageJsonContent, computed.enginesNode);
  const updatedCiWorkflow = updateCiWorkflowContent(ciWorkflowContent, computed.ciMatrix);

  const enginesChanged = updatedPackageJson !== packageJsonContent;
  const ciChanged = updatedCiWorkflow !== ciWorkflowContent;
  const changed = enginesChanged || ciChanged;
  const analysis = analyzeChanges(currentEnginesNode, computed);

  console.log(`Date: ${today}`);
  console.log(`Current engines.node:  ${currentEnginesNode}`);
  console.log(`Computed engines.node: ${computed.enginesNode}`);
  console.log(`Computed CI matrix:    [${computed.ciMatrix.join(', ')}]`);

  if (args.githubOutput) {
    const prBody = [
      'Automated update of supported Node.js versions based on the official [Node.js Release Schedule](https://github.com/nodejs/Release#release-schedule).',
      '',
      `- **Previous \`engines.node\`**: \`${currentEnginesNode}\``,
      `- **Updated \`engines.node\`**: \`${computed.enginesNode}\``,
      `- **CI matrix**: \`[${computed.ciMatrix.join(', ')}]\``,
      `- **Changeset bump**: \`${analysis.bump}\``,
      '',
      'Active Node.js lines included:',
      ...computed.active.map(
        line => `- Node ${line.major} (${line.isLts ? `LTS from v${line.minVersion}` : 'Current'}, EOL ${line.end})`,
      ),
    ].join('\n');

    writeGithubOutput(args.githubOutput, {
      changed: String(changed),
      engines_changed: String(enginesChanged),
      bump: analysis.bump,
      engines: computed.enginesNode,
      summary: analysis.summary,
      pr_body: prBody,
    });
  }

  if (!changed) {
    console.log('Node.js support is up to date.');
    return;
  }

  if (args.check) {
    console.log(`Update needed: ${analysis.summary}`);
    process.exitCode = 1;
    return;
  }

  if (enginesChanged) {
    fs.writeFileSync(PACKAGE_JSON_PATH, updatedPackageJson, 'utf8');
    const changesetContent = `---\n'jest-extended': ${analysis.bump}\n---\n\n${analysis.summary}\n`;
    fs.writeFileSync(CHANGESET_PATH, changesetContent, 'utf8');
  }

  if (ciChanged) {
    fs.writeFileSync(CI_WORKFLOW_PATH, updatedCiWorkflow, 'utf8');
  }

  console.log(`Updated Node.js support: ${analysis.summary}`);
}

if (require.main === module) {
  main().catch(error => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = {
  analyzeChanges,
  computeNodeSupport,
  parseEnginesNode,
  updateCiWorkflowContent,
  updatePackageJsonContent,
};
