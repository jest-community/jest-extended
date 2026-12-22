const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '..');
const MATCHERS_DIR = path.join(ROOT_DIR, 'src', 'matchers');
const MATCHERS_INDEX = path.join(MATCHERS_DIR, 'index.ts');
const TYPETESTS_DIR = path.join(ROOT_DIR, 'typetests');
const EXCLUDED_DIRS = new Set(['exhaustiveness', 'no-shadowing']);

function getRuntimeMatchers() {
  const sourceText = fs.readFileSync(MATCHERS_INDEX, 'utf8');
  const sourceFile = ts.createSourceFile(MATCHERS_INDEX, sourceText, ts.ScriptTarget.Latest, true);
  const names = [];

  ts.forEachChild(sourceFile, node => {
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const element of node.exportClause.elements) {
        names.push(element.name.text);
      }
    }
  });

  return names.sort();
}

function getMatcherArity(name) {
  const filePath = path.join(MATCHERS_DIR, `${name}.ts`);
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);

  let result = null;
  ts.forEachChild(sourceFile, node => {
    if (
      !ts.isFunctionDeclaration(node) ||
      node.name?.text !== name ||
      !node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      return;
    }

    const params = node.parameters.filter(param => param.name.getText(sourceFile) !== 'this').slice(1);
    const nonRestParams = params.filter(param => !param.dotDotDotToken);
    const minArgs = nonRestParams.filter(param => !param.questionToken && !param.initializer).length;
    const maxNonRestArgs = nonRestParams.length;
    result = {
      minArgs,
      maxNonRestArgs,
      hasOptional: maxNonRestArgs > minArgs,
      hasRest: params.some(param => Boolean(param.dotDotDotToken)),
    };
  });

  if (!result) {
    throw new Error(`Could not find exported function declaration for matcher '${name}' in ${filePath}`);
  }
  return result;
}

function collectTypeTestFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (dir === TYPETESTS_DIR && EXCLUDED_DIRS.has(entry.name)) {
        continue;
      }
      collectTypeTestFiles(fullPath, files);
    } else if (entry.name.endsWith('.tst.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}

function getSuppressedLines(sourceText) {
  const lines = sourceText.split(/\r?\n/);
  const suppressed = new Set();
  for (let i = 1; i < lines.length; i += 1) {
    if (/^\s*\/\/\s*@ts-expect-error\b/.test(lines[i - 1])) {
      suppressed.add(i);
    }
  }
  return suppressed;
}

function isDirectToBeSignatureAssertion(expectTypeCall) {
  const typeAccess = expectTypeCall.parent;
  if (!typeAccess || !ts.isPropertyAccessExpression(typeAccess) || typeAccess.name.text !== 'type') {
    return false;
  }
  const toBeAccess = typeAccess.parent;
  if (!toBeAccess || !ts.isPropertyAccessExpression(toBeAccess) || toBeAccess.name.text !== 'toBe') {
    return false;
  }
  return Boolean(toBeAccess.parent && ts.isCallExpression(toBeAccess.parent));
}

function collectExercisedArities(files) {
  const callArities = new Map();
  const signatureAsserted = new Set();

  for (const filePath of files) {
    const sourceText = fs.readFileSync(filePath, 'utf8');
    const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
    const suppressedLines = getSuppressedLines(sourceText);

    function visit(node) {
      if (ts.isCallExpression(node)) {
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line;
        if (!suppressedLines.has(line)) {
          if (ts.isPropertyAccessExpression(node.expression)) {
            const name = node.expression.name.text;
            let arities = callArities.get(name);
            if (!arities) {
              arities = new Set();
              callArities.set(name, arities);
            }
            arities.add(node.arguments.length);
          } else if (
            ts.isIdentifier(node.expression) &&
            node.expression.text === 'expectType' &&
            isDirectToBeSignatureAssertion(node)
          ) {
            const [firstArg] = node.arguments;
            if (firstArg && ts.isPropertyAccessExpression(firstArg)) {
              signatureAsserted.add(firstArg.name.text);
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    }

    visit(sourceFile);
  }

  return { callArities, signatureAsserted };
}

function main() {
  const runtimeMatchers = getRuntimeMatchers();
  const typeTestFiles = collectTypeTestFiles(TYPETESTS_DIR);
  const { callArities, signatureAsserted } = collectExercisedArities(typeTestFiles);
  const errors = [];

  for (const name of runtimeMatchers) {
    if (signatureAsserted.has(name)) {
      continue;
    }

    const arity = getMatcherArity(name);
    const seen = callArities.get(name);
    if (!seen || seen.size === 0) {
      errors.push(`${name}: missing explicit positive type test in typetests/**/*.tst.ts`);
      continue;
    }

    const seenList = Array.from(seen).sort((a, b) => a - b);
    if (arity.hasOptional) {
      if (!seen.has(arity.minArgs)) {
        errors.push(`${name}: must be called with ${arity.minArgs} argument(s) (seen: ${seenList.join(', ')})`);
      }
      if (!seenList.some(count => count >= arity.maxNonRestArgs)) {
        errors.push(
          `${name}: must be called with at least ${arity.maxNonRestArgs} argument(s) to cover optional parameters (seen: ${seenList.join(', ')})`,
        );
      }
    }
    if (arity.hasRest) {
      if (!seenList.some(count => count >= arity.minArgs + 2)) {
        errors.push(
          `${name}: must be called with at least ${arity.minArgs + 2} argument(s) to cover rest parameters (seen: ${seenList.join(', ')})`,
        );
      }
    }
    if (!arity.hasOptional && !arity.hasRest && !seen.has(arity.minArgs)) {
      errors.push(`${name}: must be called with ${arity.minArgs} argument(s) (seen: ${seenList.join(', ')})`);
    }
  }

  if (errors.length > 0) {
    console.error('Matcher type test coverage errors:\n' + errors.map(error => `  - ${error}`).join('\n'));
    process.exit(1);
  }

  console.log(`Verified all ${runtimeMatchers.length} matchers are exercised with required arities in typetests.`);
}

main();
