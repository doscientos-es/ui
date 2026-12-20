import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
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
  const baseline = JSON.parse(await readFile('scripts/public-api-baseline.json', 'utf8'))
  await writeFile(join(temp, 'api.json'), JSON.stringify(baseline))
  await writeFile(
    join(temp, 'consumer.mjs'),
    `
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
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
const baseline=JSON.parse(readFileSync(new URL('./api.json',import.meta.url),'utf8'))
const cjsRoot=require('@doscientos/ui')
for(const [name,keys] of Object.entries(baseline)){
  const specifier=name==='root'?'@doscientos/ui':'@doscientos/ui/'+name
  const esm=await import(specifier)
  const cjs=require(specifier)
  for(const key of keys){
    assert.ok(key in esm && key in cjs, specifier+' removed '+key)
  }
  assert.deepEqual(Object.keys(esm).sort(),Object.keys(cjs).sort(),specifier+' has different ESM and CJS exports')
  if(name==='root'||name==='utils') continue
  for(const key of Object.keys(esm)){
    assert.equal(esm[key],ui[key],specifier+' duplicates ESM '+key)
    assert.equal(cjs[key],cjsRoot[key],specifier+' duplicates CJS '+key)
  }
}
`,
  )
  execFileSync(process.execPath, ['consumer.mjs'], { cwd: temp, stdio: 'inherit' })
  const sample = `import { Button, type ButtonProps } from '@doscientos/ui/button'
import { DoscientosProvider } from '@doscientos/ui'
import { readSearchParamInt } from '@doscientos/ui/utils'
const props: ButtonProps = { isDisabled: true }
void [Button, DoscientosProvider, readSearchParamInt, props]
`
  for (const extension of ['mts', 'cts']) {
    await writeFile(join(temp, 'consumer.' + extension), sample)
  }
  execFileSync(
    process.execPath,
    [
      resolve('node_modules/typescript/bin/tsc'),
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--module',
      'nodenext',
      '--target',
      'es2022',
      'consumer.mts',
      'consumer.cts',
    ],
    { cwd: temp, stdio: 'inherit' },
  )
  const catalog = JSON.parse(await readFile(join(root, 'dist/component-catalog.json'), 'utf8'))
  const version = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')).version
  if (catalog.version !== version) throw new Error('Documentation version does not match package')
  for (const family of catalog.families) {
    const actual = Object.keys(
      await import(
        pathToFileURL(join(root, 'dist/generated-entrypoints', family.name + '.js')).href
      ),
    ).sort()
    const documented = family.exports
      .filter((e) => e.kind === 'value')
      .map((e) => e.name)
      .sort()
    if (JSON.stringify(actual) !== JSON.stringify(documented))
      throw new Error('Documentation differs from runtime: ' + family.name)
  }
  for (const file of ['llms.txt', 'llms-full.txt']) await readFile(join(root, 'dist', file), 'utf8')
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
