// Compile the canonical Persian JSON into tree-shakeable named exports.
// English and future non-default catalogs load only after that locale is selected.
import fs from 'node:fs/promises';
import ts from 'typescript';
import prettier from 'prettier';
const catalog = JSON.parse(await fs.readFile('src/content/locales/fa.json', 'utf8'));
const input = await fs.readFile('src/content/catalog.ts', 'utf8');
const source = ts.createSourceFile('catalog.ts', input, ts.ScriptTarget.Latest, true);
const factory = source.statements.find(
  (n) => ts.isFunctionDeclaration(n) && n.name?.text === 'createCopy',
);
if (!factory?.body) throw Error('The typed interface-copy factory is missing');
function lookup(key) {
  let value = catalog;
  for (const part of key.split('.')) value = value?.[part];
  if (typeof value !== 'string') throw Error('Missing canonical UI copy: ' + key);
  return value;
}
const transform = (context) => {
  const visit = (node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'translate'
    ) {
      const key = node.arguments[1];
      if (!key || !ts.isStringLiteral(key)) throw Error('Catalog keys must be static');
      const text = lookup(key.text);
      if (node.arguments.length < 3)
        return ts.setEmitFlags(ts.factory.createStringLiteral(text), ts.EmitFlags.NoAsciiEscaping);
      const values = node.arguments[2];
      if (!ts.isObjectLiteralExpression(values)) throw Error('Catalog parameters must be explicit');
      const params = new Map(
        values.properties.map((p) => [p.name.getText(source), ts.visitNode(p.initializer, visit)]),
      );
      const pieces = text.split(/(\{\{\w+\}\})/);
      if (pieces.length === 1)
        return ts.setEmitFlags(ts.factory.createStringLiteral(text), ts.EmitFlags.NoAsciiEscaping);
      const spans = [];
      for (let i = 1; i < pieces.length; i += 2) {
        const name = pieces[i].slice(2, -2),
          expression = params.get(name);
        if (!expression) throw Error('Missing parameter ' + name + ' for ' + key.text);
        const last = i + 2 >= pieces.length;
        spans.push(
          ts.factory.createTemplateSpan(
            expression,
            last
              ? ts.factory.createTemplateTail(pieces[i + 1] ?? '')
              : ts.factory.createTemplateMiddle(pieces[i + 1] ?? ''),
          ),
        );
      }
      return ts.factory.createTemplateExpression(ts.factory.createTemplateHead(pieces[0]), spans);
    }
    return ts.visitEachChild(node, visit, context);
  };
  return (node) => ts.visitNode(node, visit);
};
const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
const declarations = factory.body.statements.filter(ts.isVariableStatement).map((statement) => {
  const transformed = ts.transform(statement, [transform]);
  const exported = ts.factory.updateVariableStatement(
    transformed.transformed[0],
    [ts.factory.createModifier(ts.SyntaxKind.ExportKeyword)],
    transformed.transformed[0].declarationList,
  );
  return printer.printNode(ts.EmitHint.Unspecified, exported, source);
});
const text = await prettier.format(
  '// Generated from locales/fa.json by scripts/generate-copy.mjs. Do not edit values here.\n// Named exports keep unrelated feature copy out of the initial route bundle.\n' +
    declarations.join('\n') +
    '\nexport const coreCopy = ' +
    JSON.stringify(
      Object.fromEntries(Object.entries(catalog).filter(([key]) => key !== 'catalog')),
    ) +
    ' as const;\n',
  { parser: 'typescript', ...(await prettier.resolveConfig('src/content/fa.ts')) },
);
const target = 'src/content/fa.ts';
if (process.argv.includes('--check')) {
  if ((await fs.readFile(target, 'utf8')) !== text)
    throw Error('Persian copy is stale; run node scripts/generate-copy.mjs');
  console.log('Canonical locale exports are current.');
} else {
  await fs.writeFile(target, text);
  console.log('Generated named Persian exports from the canonical locale.');
}
