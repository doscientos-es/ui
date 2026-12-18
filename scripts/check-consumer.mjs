import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve, dirname } from 'node:path'
import { gzipSync } from 'node:zlib'

// Resolve only the library's own ESM chunks, excluding framework and peer dependencies.
async function bundleBytes(path, visited = new Set()) {
  if (visited.has(path)) return 0
  visited.add(path)
  const source = await readFile(path, 'utf8')
  let total = gzipSync(source).length
  for (const [, file] of source.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+\.js)['"]/g)) {
    total += await bundleBytes(resolve(dirname(path), file), visited)
  }
  return total
}

const temp = await mkdtemp(resolve('.ui-consumer-'))
try {
  const [{ filename }] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', temp], {
      encoding: 'utf8',
    }),
  )
  const root = join(temp, 'node_modules', '@doscientos', 'ui')
  await mkdir(root, { recursive: true })
  execFileSync('tar', ['-xzf', join(temp, filename), '--strip-components=1', '-C', root])
  await writeFile(join(temp, 'package.json'), '{"type":"module","private":true}')
  await writeFile(
    join(temp, 'consumer.mjs'),
    `
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {DataTable,DataTableToolbar,TableQueryProvider,useTableQuery,TableColumnPicker} from '@doscientos/ui/data-table'
import {MoneyField} from '@doscientos/ui/business-fields'
import {RecordDrawer} from '@doscientos/ui/detail-drawer'
import {readSearchParamInt} from '@doscientos/ui/utils'
import * as ui from '@doscientos/ui'
for(const [name,component] of Object.entries({DataTable,DataTableToolbar,TableQueryProvider,useTableQuery,TableColumnPicker,MoneyField,RecordDrawer})){
assert.equal(typeof component,'function')
assert.equal(ui[name],component)
}
assert.equal(readSearchParamInt('page=3','page'),3)
const require=createRequire(import.meta.url)
assert.equal(typeof require('@doscientos/ui/data-table').DataTable,'function')
require.resolve('@doscientos/ui/styles.css')
`,
  )
  execFileSync(process.execPath, ['consumer.mjs'], { cwd: temp, stdio: 'inherit' })
  const manifest = JSON.parse(await readFile('src/generated-entrypoints/manifest.json', 'utf8'))
  for (const name of manifest) {
    const size = await bundleBytes(join(root, 'dist', 'generated-entrypoints', name + '.js'))
    const limit = name === 'utils' ? 16 : 64
    process.stdout.write(name + ' ' + size + ' bytes gzip\n')
    if (size > limit * 1024) throw new Error(name + ' supera el límite de ' + limit + ' KiB')
  }
} finally {
  await rm(temp, { recursive: true, force: true })
}
