const fs = require('node:fs');
const path = require('node:path');
const prettier = require('prettier');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '..');
const MATCHERS_DIR = path.join(ROOT_DIR, 'src', 'matchers');
const MATCHERS_INDEX = path.join(MATCHERS_DIR, 'index.ts');
const UTILS_INDEX = path.join(ROOT_DIR, 'src', 'utils', 'index.ts');
const OUTPUT_FILE = path.join(ROOT_DIR, 'types', 'matchers.d.ts');

const SHARED_TYPE_NAMES = ['AsymmetricMatcher', 'NonStringIterable'];

function extractRawJsDoc(node, sourceText) {
  const ranges = ts.getLeadingCommentRanges(sourceText, node.pos);
  if (!ranges || ranges.length === 0) {
    return '';
  }

  const lastRange = ranges[ranges.length - 1];
  const comment = sourceText.slice(lastRange.pos, lastRange.end);
  if (!comment.startsWith('/**')) {
    return '';
  }

  return comment
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line, index) => (index === 0 ? `  ${line.trimStart()}` : `  ${line.replace(/^\s*(?=\*)/, ' ')}`))
    .join('\n');
}

function getExportedMatcherEntries() {
  const sourceText = fs.readFileSync(MATCHERS_INDEX, 'utf8');
  const sourceFile = ts.createSourceFile(MATCHERS_INDEX, sourceText, ts.ScriptTarget.Latest, true);
  const entries = [];

  ts.forEachChild(sourceFile, node => {
    if (!ts.isExportDeclaration(node)) {
      return;
    }

    if (!node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier)) {
      throw new Error(`Unsupported export declaration in ${MATCHERS_INDEX}: ${node.getText(sourceFile)}`);
    }

    if (!node.exportClause || !ts.isNamedExports(node.exportClause)) {
      throw new Error(`Expected named exports in ${MATCHERS_INDEX}: ${node.getText(sourceFile)}`);
    }

    const modulePath = node.moduleSpecifier.text;
    const filePath = path.resolve(MATCHERS_DIR, `${modulePath}.ts`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Matcher file not found for "${modulePath}": ${filePath}`);
    }

    for (const element of node.exportClause.elements) {
      const localName = element.propertyName ? element.propertyName.text : element.name.text;
      const exportedName = element.name.text;
      entries.push({ exportedName, localName, filePath });
    }
  });

  if (entries.length === 0) {
    throw new Error(`No matcher exports found in ${MATCHERS_INDEX}`);
  }

  return entries.sort((a, b) => (a.exportedName < b.exportedName ? -1 : a.exportedName > b.exportedName ? 1 : 0));
}

function extractSharedTypeDeclarations() {
  const sourceText = fs.readFileSync(UTILS_INDEX, 'utf8');
  const sourceFile = ts.createSourceFile(UTILS_INDEX, sourceText, ts.ScriptTarget.Latest, true);
  const found = new Map();

  ts.forEachChild(sourceFile, node => {
    const isExported = node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!isExported) {
      return;
    }
    if (
      (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
      SHARED_TYPE_NAMES.includes(node.name.text)
    ) {
      found.set(node.name.text, node.getText(sourceFile));
    }
  });

  return SHARED_TYPE_NAMES.map(name => {
    const declaration = found.get(name);
    if (!declaration) {
      throw new Error(`Expected exported declaration "${name}" in ${UTILS_INDEX}`);
    }
    return declaration;
  });
}

function formatFunctionSignature(node, exportedName, sourceFile, sourceText, filePath) {
  const jsDoc = extractRawJsDoc(node, sourceText);
  const typeParams = node.typeParameters ? `<${node.typeParameters.map(tp => tp.getText(sourceFile)).join(', ')}>` : '';

  const nonThisParams = node.parameters.filter(param => param.name.getText(sourceFile) !== 'this');
  if (nonThisParams.length === 0) {
    throw new Error(`Matcher "${exportedName}" in ${filePath} must accept at least the received value parameter`);
  }

  const params = nonThisParams
    .slice(1)
    .map(param => {
      if (!ts.isIdentifier(param.name)) {
        throw new Error(
          `Matcher "${exportedName}" in ${filePath} uses a destructured parameter (${param.getText(sourceFile)}), which cannot be emitted directly into a .d.ts signature`,
        );
      }
      if (!param.type) {
        throw new Error(
          `Matcher "${exportedName}" in ${filePath} parameter "${param.name.text}" is missing an explicit type annotation`,
        );
      }

      const rest = param.dotDotDotToken ? '...' : '';
      const paramName = param.name.text;
      const optional = param.questionToken || param.initializer ? '?' : '';
      const paramType = param.type.getText(sourceFile).replace(/\bJestMockOrSpy\b/g, 'Mock');
      return `${rest}${paramName}${optional}: ${paramType}`;
    })
    .join(', ');

  return { name: exportedName, jsDoc, typeParams, params };
}

function extractMatcherSignatures({ exportedName, localName, filePath }) {
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  const matchingFunctions = [];

  ts.forEachChild(sourceFile, node => {
    if (
      ts.isFunctionDeclaration(node) &&
      node.name?.text === localName &&
      node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      matchingFunctions.push(node);
    }
  });

  if (matchingFunctions.length === 0) {
    throw new Error(
      `Could not find exported function declaration "${localName}" for matcher "${exportedName}" in ${filePath}`,
    );
  }

  const overloads = matchingFunctions.filter(fn => fn.body === undefined);
  const declarationsToEmit = overloads.length > 0 ? overloads : matchingFunctions;

  return declarationsToEmit.map(node => formatFunctionSignature(node, exportedName, sourceFile, sourceText, filePath));
}

async function main() {
  const sharedTypes = extractSharedTypeDeclarations();
  const entries = getExportedMatcherEntries();
  const matchers = entries.flatMap(extractMatcherSignatures);

  const methods = matchers
    .map(({ name, jsDoc, typeParams, params }) => {
      const signature = `  ${name}${typeParams}(${params}): R;`;
      return jsDoc ? `${jsDoc}\n${signature}` : signature;
    })
    .join('\n\n');

  const rawOutput = [
    '// This file is auto-generated by scripts/generate-types.cjs. Do not edit manually.',
    ...sharedTypes,
    '',
    'export interface CustomMatchers<R, Mock> {',
    methods,
    '}',
    '',
  ].join('\n');

  const prettierConfig = (await prettier.resolveConfig(OUTPUT_FILE)) ?? {};
  const formatted = await prettier.format(rawOutput, {
    ...prettierConfig,
    filepath: OUTPUT_FILE,
  });

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, formatted, 'utf8');
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
