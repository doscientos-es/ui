import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { readPublicApi, root } from './public-api.mjs'

const entriesDir = join(root, 'src/generated-entrypoints')
const api = await readPublicApi()
await mkdir(entriesDir, { recursive: true })

// Keep unchanged file timestamps stable for incremental builds and watch mode.
async function writeIfChanged(name, content) {
  const path = join(entriesDir, name)
  if ((await readFile(path, 'utf8').catch(() => null)) !== content) {
    await writeFile(path, content)
  }
}

const names = [...api.keys()]
const expected = new Set([...names.map((name) => name + '.ts'), 'manifest.json'])
for (const file of await readdir(entriesDir)) {
  if (!expected.has(file)) await rm(join(entriesDir, file), { recursive: true, force: true })
}
for (const [name, modules] of api) {
  await writeIfChanged(
    name + '.ts',
    modules.map((module) => `export * from '../${module}'\n`).join(''),
  )
}
await writeIfChanged('manifest.json', JSON.stringify(names, null, 2) + '\n')
process.stdout.write(`Generated ${names.length} @doscientos/ui entrypoints.\n`)
