import { readdir, readFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'

import ts from 'typescript'

import { readPublicApi, root } from './public-api.mjs'

const src = join(root, 'src')
const layers = {
  utils: ['utils'],
  foundations: ['foundations', 'utils'],
  hooks: ['hooks', 'foundations', 'utils'],
  components: ['components', 'hooks', 'foundations', 'utils'],
  patterns: ['patterns', 'components', 'hooks', 'foundations', 'utils'],
}
const files = (await readdir(src, { recursive: true }))
  .filter((name) => /\.(ts|tsx)$/.test(name) && !/\.(test|stories)\./.test(name))
  .map((name) => join(src, name))
  .filter((file) => Object.hasOwn(layers, relative(src, file).split(/[\\/]/)[0]))
const known = new Set(files)
const layer = (file) => relative(src, file).split(/[\\/]/)[0]
const graph = new Map()
const display = (file) => relative(root, file).replaceAll('\\', '/')

for (const file of files) {
  const edges = []
  const source = await readFile(file, 'utf8')
  for (const { fileName: specifier } of ts.preProcessFile(source, true, true).importedFiles) {
    if (specifier === '@doscientos/ui' || specifier.startsWith('@doscientos/ui/')) {
      throw new Error(`${display(file)}: import implementation files, not the package itself`)
    }
    if (!specifier.startsWith('.') && !specifier.startsWith('~/')) {
      if (layer(file) === 'utils' && /^(react(?:-dom|-aria-components)?)(?:\/|$)/.test(specifier)) {
        throw new Error(`${display(file)}: utils must not depend on React`)
      }
      continue
    }
    const base = specifier.startsWith('~/')
      ? resolve(src, specifier.slice(2))
      : resolve(dirname(file), specifier)
    const target = [base, base + '.ts', base + '.tsx', join(base, 'index.ts')].find((path) =>
      known.has(path),
    )
    if (!target || !layers[layer(file)].includes(layer(target))) {
      throw new Error(`${display(file)}: forbidden internal dependency ${specifier}`)
    }
    edges.push(target)
  }
  graph.set(file, edges)
}

const active = new Set()
const done = new Set()
function visit(file, stack = []) {
  if (active.has(file)) {
    throw new Error(
      `Circular dependency: ${[...stack.slice(stack.indexOf(file)), file].map(display).join(' -> ')}`,
    )
  }
  if (done.has(file)) return
  active.add(file)
  for (const target of graph.get(file) ?? []) visit(target, [...stack, file])
  active.delete(file)
  done.add(file)
}
for (const file of files) visit(file)
const api = await readPublicApi()
process.stdout.write(`Verified ${files.length} source modules and ${api.size} public subpaths.\n`)
