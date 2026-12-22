const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '..');
const MATCHERS_DIR = path.join(ROOT_DIR, 'src', 'matchers');
const MATCHERS_DTS = path.join(ROOT_DIR, 'types', 'matchers.d.ts');
const INDEX_DTS = path.join(ROOT_DIR, 'types', 'index.d.ts');

const JEST_RETURN_OVERRIDES = {
  fail: 'never',
  toReject: 'Promise<R>',
  toResolve: 'Promise<R>',
};

function normalizeTypeText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/^\|\s*/, '')
    .replace(/\bNonStringIterable<([^>]+)>/g, 'Iterable<$1> & object')
    .trim();
}

function formatParams(params, sourceFile, mapMockType) {
  return params
    .map(param => {
      const rest = param.dotDotDotToken ? '...' : '';
      const optional = param.questionToken || param.initializer ? '?' : '';
      let paramType = param.type ? normalizeTypeText(param.type.getText(sourceFile)) : 'unknown';
      if (mapMockType) {
        paramType = paramType.replace(/\bJestMockOrSpy\b/g, 'Mock');
      }
      return `${rest}${optional}:${paramType}`;
    })
    .join(', ');
}

function getSourceMatchers() {
  const files = fs
    .readdirSync(MATCHERS_DIR)
    .filter(file => file.endsWith('.ts') && file !== 'index.ts')
    .sort();
  const map = new Map();

  for (const file of files) {
    const filePath = path.join(MATCHERS_DIR, file);
    const sourceText = fs.readFileSync(filePath, 'utf8');
    const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);

    ts.forEachChild(sourceFile, node => {
      if (
        !ts.isFunctionDeclaration(node) ||
        !node.name ||
        !node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)
      ) {
        return;
      }

      const typeParams = node.typeParameters
        ? `<${node.typeParameters.map(tp => normalizeTypeText(tp.getText(sourceFile))).join(', ')}>`
        : '';
      const params = node.parameters.filter(param => param.name.getText(sourceFile) !== 'this').slice(1);
      map.set(node.name.text, `${typeParams}(${formatParams(params, sourceFile, true)})`);
    });
  }

  return map;
}

function getInterfaceMatchers(filePath, interfaceName, mapMockType) {
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  const map = new Map();

  function visit(node) {
    if (ts.isInterfaceDeclaration(node) && node.name.text === interfaceName) {
      for (const member of node.members) {
        if (ts.isMethodSignature(member) && member.name) {
          const typeParams = member.typeParameters
            ? `<${member.typeParameters.map(tp => normalizeTypeText(tp.getText(sourceFile))).join(', ')}>`
            : '';
          const returnType = member.type ? normalizeTypeText(member.type.getText(sourceFile)) : '';
          map.set(member.name.getText(sourceFile), {
            params: `${typeParams}(${formatParams(member.parameters, sourceFile, mapMockType)})`,
            returnType,
          });
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return map;
}

function main() {
  const sourceMatchers = getSourceMatchers();
  const matchersDts = getInterfaceMatchers(MATCHERS_DTS, 'CustomMatchers', false);
  const indexDts = getInterfaceMatchers(INDEX_DTS, 'Matchers', true);

  const allNames = Array.from(new Set([...sourceMatchers.keys(), ...matchersDts.keys(), ...indexDts.keys()])).sort();
  const errors = [];

  for (const name of allNames) {
    const srcSig = sourceMatchers.get(name);
    const matchersSig = matchersDts.get(name);
    const indexSig = indexDts.get(name);

    if (!srcSig) {
      errors.push(`${name}: declared in types/*.d.ts but missing from src/matchers/`);
      continue;
    }
    if (!matchersSig) {
      errors.push(`${name}: missing from types/matchers.d.ts`);
    } else if (srcSig !== matchersSig.params) {
      errors.push(
        `${name}: drift between src/matchers/${name}.ts (${srcSig}) and types/matchers.d.ts (${matchersSig.params})`,
      );
    }

    if (!indexSig) {
      errors.push(`${name}: missing from types/index.d.ts`);
    } else {
      const expectedReturn = JEST_RETURN_OVERRIDES[name] ?? 'R';
      if (srcSig !== indexSig.params || indexSig.returnType !== expectedReturn) {
        errors.push(
          `${name}: drift between src/matchers/${name}.ts (${srcSig}: ${expectedReturn}) and types/index.d.ts (${indexSig.params}: ${indexSig.returnType})`,
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error('Matcher type drift detected:\n' + errors.map(error => `  - ${error}`).join('\n'));
    process.exit(1);
  }

  console.log(`Verified ${allNames.length} matchers have no signature drift.`);
}

main();
