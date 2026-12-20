import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'

import ts from 'typescript'

import { readPublicApi, root } from './public-api.mjs'

const api = await readPublicApi()
const packageJson = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const src = join(root, 'src')
const guide = new Map(
  (await readFile(join(root, 'docs/component-guide.tsv'), 'utf8'))
    .trim()
    .split('\n')
    .map((line) => {
      const [name, purpose, related] = line.split('|')
      if (!name || !purpose || !related) throw new Error('Invalid component guide row: ' + line)
      return [name, { purpose, related: related.split(',') }]
    }),
)
if (guide.size !== api.size) throw new Error('The component guide does not match the public API')
const allFiles = await readdir(src, { recursive: true })
const slash = (path) => path.replaceAll('\\', '/')
const stories = []
for (const file of allFiles.filter((file) => file.endsWith('.stories.tsx')).sort()) {
  const contents = await readFile(join(src, file), 'utf8')
  const title = /\btitle:\s*['"]([^'"]+)['"]/.exec(contents)?.[1]
  if (!title) throw new Error('Missing Storybook title: ' + file)
  const ast = ts.createSourceFile(file, contents, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const examples = ast.statements.flatMap((stmt) =>
    ts.isVariableStatement(stmt) &&
    stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ? stmt.declarationList.declarations.map((d) => d.name.getText(ast))
      : [],
  )
  stories.push({ title, file: 'src/' + slash(file), examples })
}

const config = ts.readConfigFile(join(root, 'tsconfig.json'), ts.sys.readFile)
if (config.error) throw new Error('Cannot read tsconfig.json')
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
const program = ts.createProgram(parsed.fileNames, parsed.options)
const checker = program.getTypeChecker()
const display = (parts) => ts.displayPartsToString(parts)
const description = (symbol) => display(symbol.getDocumentationComment(checker))
const format =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
const sanitize = (value) => value.replaceAll(root, '').replaceAll(slash(root), '')
const sourcePath = (file) => slash(relative(root, file))

function symbolInfo(symbol) {
  const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
  const declarations = target.declarations ?? []
  const own = declarations.find((d) => sourcePath(d.getSourceFile().fileName).startsWith('src/'))
  const declaration = own ?? target.valueDeclaration ?? declarations[0]
  const isValue = Boolean(target.flags & ts.SymbolFlags.Value)
  const entry = {
    name: symbol.name,
    kind: isValue ? 'value' : 'type',
    description: description(symbol) || description(target),
    tags: target
      .getJsDocTags(checker)
      .map((tag) => ({ name: tag.name, text: display(tag.text ?? []) })),
    ...(own ? { source: sourcePath(own.getSourceFile().fileName) } : {}),
  }
  if (declaration && isValue) {
    const type = checker.getTypeOfSymbolAtLocation(target, declaration)
    const calls = type.getCallSignatures()
    entry.signatures = calls.map((signature) =>
      sanitize(checker.signatureToString(signature, declaration, format)),
    )
    // Document library-defined parameters; inherited React/React Aria HTML props stay in .d.ts.
    const props = calls[0]?.getParameters()[0]
    if (props) {
      const propsType = checker.getTypeOfSymbolAtLocation(props, declaration)
      entry.parameters = propsType
        .getProperties()
        .filter((p) =>
          (p.declarations ?? []).some((d) =>
            sourcePath(d.getSourceFile().fileName).startsWith('src/'),
          ),
        )
        .map((p) => ({
          name: p.name,
          type: sanitize(
            checker.typeToString(
              checker.getTypeOfSymbolAtLocation(p, declaration),
              declaration,
              format,
            ),
          ),
          required: !(p.flags & ts.SymbolFlags.Optional),
          description: description(p),
        }))
    }
  } else if (own && ts.isTypeAliasDeclaration(own)) {
    entry.definition = own.type.getText(own.getSourceFile())
  }
  return entry
}

const families = []
for (const [name, modules] of api) {
  const instructions = guide.get(name)
  if (!instructions) throw new Error('Missing component guidance for ' + name)
  for (const related of instructions.related)
    if (!api.has(related)) throw new Error('Unknown related family: ' + related)
  const file = program.getSourceFile(join(src, 'generated-entrypoints', name + '.ts'))
  const moduleSymbol = file && checker.getSymbolAtLocation(file)
  if (!moduleSymbol) throw new Error('Missing generated public entrypoint: ' + name)
  const dirs = [...new Set(modules.map((m) => 'src/' + m.slice(0, m.lastIndexOf('/')) + '/'))]
  const examples = stories.filter((s) => dirs.some((dir) => s.file.startsWith(dir)))
  const visual = !['hooks', 'utils'].includes(name)
  if (visual && !examples.length) throw new Error('No colocated Storybook examples for ' + name)
  families.push({
    name,
    import: '@doscientos/ui/' + name,
    category:
      name === 'hooks' || name === 'utils'
        ? name
        : modules[0]
            .split('/')
            .slice(0, modules[0].startsWith('components/') ? 2 : 1)
            .join('/'),
    ...instructions,
    visual,
    sources: modules.map((m) => 'src/' + m),
    exports: checker
      .getExportsOfModule(moduleSymbol)
      .map(symbolInfo)
      .sort((a, b) => a.name.localeCompare(b.name)),
    stories: examples,
  })
}

const recipeStories = stories.filter((s) => s.file.startsWith('src/stories/'))
const catalog = {
  schemaVersion: 1,
  package: packageJson.name,
  version: packageJson.version,
  families,
  recipes: recipeStories,
}
const intro =
  [
    '# @doscientos/ui',
    '',
    'Versión documentada: ' + packageJson.version,
    '',
    'React 19, React Aria y Tailwind CSS v4. Usa componentes de la versión instalada, nunca copies implementaciones.',
    'La app gestiona datos, permisos, rutas, autenticación, persistencia y operaciones de negocio.',
    '',
    '## Recursos',
    '- [Catálogo estructurado](component-catalog.json)',
    '- [Referencia completa](llms-full.txt)',
    '- [Storybook](https://ui.doscientos.es)',
    '- [Guía para agentes](https://github.com/doscientos-es/ui/blob/main/AGENT-GUIDE.md)',
    '- [Arquitectura](https://github.com/doscientos-es/ui/blob/main/docs/architecture.md)',
    '',
    '## Elegir una familia',
    ...families.map((f) => '- [' + f.import + '](catalog/' + f.name + '.json): ' + f.purpose),
  ].join('\n') + '\n'
const full =
  [
    intro,
    '## API por familia',
    ...families.flatMap((f) => [
      '### ' + f.name,
      'Import: ' + f.import,
      f.purpose,
      'Relacionado: ' + f.related.join(', '),
      ...f.exports.map(
        (e) =>
          '- ' +
          e.name +
          ' (' +
          e.kind +
          ')' +
          (e.description ? ': ' + e.description.replaceAll('\n', ' ') : '') +
          (e.signatures?.length ? '\n  ' + e.signatures.join('\n  ') : '') +
          (e.definition ? '\n  ' + e.definition : ''),
      ),
      ...f.stories.map((s) => 'Storybook: ' + s.title + ' — ' + s.examples.join(', ')),
      '',
    ]),
    '## Recetas de aplicaciones',
    ...recipeStories.map((s) => '- ' + s.title + ': ' + s.examples.join(', ')),
  ].join('\n') + '\n'
const output = resolve(root, process.argv.includes('--storybook') ? 'storybook-static' : 'dist')
if (process.argv.includes('--storybook')) {
  const index = JSON.parse(await readFile(join(output, 'index.json'), 'utf8'))
  const entries = Object.values(index.entries)
  const manifest = JSON.parse(await readFile(join(output, 'manifests/components.json'), 'utf8'))
  const errors = Object.values(manifest.components).filter((component) => component.error)
  if (errors.length)
    throw new Error(
      'Storybook component manifest errors: ' +
        errors.map((component) => component.name).join(', '),
    )
  for (const family of families.filter((f) => f.visual)) {
    const paths = family.stories.map((s) => './' + s.file)
    if (!entries.some((e) => e.type === 'story' && paths.includes(e.importPath)))
      throw new Error('Storybook build missing ' + family.name)
    if (!entries.some((e) => e.type === 'docs' && paths.includes(e.importPath)))
      throw new Error('Storybook docs missing ' + family.name)
  }
  for (const story of stories) {
    story.links = entries
      .filter((e) => e.importPath === './' + story.file)
      .map((e) => ({ id: e.id, name: e.name, url: '?path=/' + e.type + '/' + e.id }))
  }
}
await mkdir(output, { recursive: true })
await mkdir(join(output, 'catalog'), { recursive: true })
for (const family of families) {
  await writeFile(
    join(output, 'catalog', family.name + '.json'),
    JSON.stringify(
      { schemaVersion: 1, package: catalog.package, version: catalog.version, ...family },
      null,
      2,
    ) + '\n',
  )
}
for (const [name, contents] of [
  ['component-catalog.json', JSON.stringify(catalog, null, 2) + '\n'],
  ['llms.txt', intro],
  ['llms-full.txt', full],
]) {
  await writeFile(join(output, name), contents)
}
process.stdout.write(
  'Generated documentation for ' +
    families.length +
    ' public families, ' +
    stories.length +
    ' story files.\n',
)
