import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm, symlink, readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

import { createElement } from 'react'
import { renderToString } from 'react-dom/server'

import { root } from './public-api.mjs'

const require = createRequire(import.meta.url)
// Reuse the Vite version already installed for Storybook. No application runtime dependency.
const storybookRequire = createRequire(require.resolve('@storybook/react-vite/package.json'))
const { build } = await import(pathToFileURL(storybookRequire.resolve('vite')).href)
const directory = await mkdtemp(join(root, '.ui-benchmark-'))
const results = []
const browserMode = process.argv.includes('--browser')
const browser = browserMode
  ? await (await import('playwright')).chromium.launch({ headless: true })
  : undefined
async function measureBrowser(folder, selector, rowLimit) {
  async function serve(req, res) {
    try {
      const path = new URL(req.url ?? '/', 'http://localhost').pathname
      const file = path === '/' ? 'index.html' : path.slice(1)
      if (!/^[a-zA-Z0-9._/-]+$/.test(file) || file.split('/').includes('..')) {
        res.writeHead(400).end()
        return
      }
      const payload = await readFile(join(folder, file))
      res.setHeader(
        'content-type',
        file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html',
      )
      res.end(payload)
    } catch {
      res.writeHead(404).end()
    }
  }
  const server = createServer((req, res) => {
    void serve(req, res)
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    const start = performance.now()
    await page.goto('http://127.0.0.1:' + address.port)
    await page.locator(selector).first().waitFor({ state: 'visible' })
    const durationMs = Math.round(performance.now() - start)
    assert.deepEqual(errors, [], 'Browser rendering failed')
    if (rowLimit)
      assert.ok(
        (await page.locator('tbody tr').count()) <= rowLimit,
        'Virtual row count exceeds budget',
      )
    return durationMs
  } finally {
    await page.close()
    await new Promise((resolve) => server.close(resolve))
  }
}

try {
  await mkdir(join(directory, 'node_modules/@doscientos'), { recursive: true })
  await symlink(root, join(directory, 'node_modules/@doscientos/ui'), 'junction')
  await writeFile(
    join(directory, 'package.json'),
    '{"name":"ui-benchmark","private":true,"type":"module"}',
  )
  await writeFile(
    join(directory, 'index.html'),
    '<!doctype html><html lang="es"><head><meta charset="UTF-8"><title>Consumer benchmark</title></head><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>',
  )
  const common =
    "import React from 'react'; import {createRoot} from 'react-dom/client'; import '@doscientos/ui/styles.css';\n"
  for (const [name, imports, body] of [
    [
      'button-root',
      "import {Button} from '@doscientos/ui';",
      'createRoot(document.getElementById("root")!).render(<Button>Guardar</Button>);',
    ],
    [
      'button-subpath',
      "import {Button} from '@doscientos/ui/button';",
      'createRoot(document.getElementById("root")!).render(<Button>Guardar</Button>);',
    ],
    [
      'operational',
      "import {DataTable,useDataTable} from '@doscientos/ui/data-table'; import {Button} from '@doscientos/ui/button'; import {AutocompleteCombobox} from '@doscientos/ui/combobox'; import {Calendar} from '@doscientos/ui/calendar';",
      `
const records=Array.from({length:10000},(_,i)=>({id:String(i),name:'Cliente '+i}));
const columns=[{accessorKey:'name',header:'Cliente'}];
function App(){const table=useDataTable({data:records,columns,getRowId:(row)=>row.id,initialState:{pagination:{pageIndex:0,pageSize:10000}}});return <main><Button>Crear</Button><AutocompleteCombobox label="Cliente" items={records} getItemKey={r=>r.id} getItemLabel={r=>r.name}/><DataTable table={table} virtualRows={{rowHeight:40,viewportHeight:480}}/><Calendar aria-label="Agenda" items={[]} value={new Date(2026,1,1)}/></main>}
createRoot(document.getElementById("root")!).render(<App/>);
`,
    ],
  ]) {
    await writeFile(join(directory, 'main.tsx'), common + imports + '\n' + body)
    const start = performance.now()
    const result = await build({
      root: directory,
      configFile: false,
      logLevel: 'error',
      build: { write: browserMode, outDir: join(directory, 'out-' + name), minify: true },
    })
    const durationMs = Math.round(performance.now() - start)
    const outputs = (Array.isArray(result) ? result : [result]).flatMap((bundle) => bundle.output)
    const js = outputs
      .filter((file) => file.type === 'chunk')
      .reduce((n, file) => n + gzipSync(file.code).length, 0)
    const css = outputs
      .filter((file) => file.type === 'asset' && file.fileName.endsWith('.css'))
      .reduce((n, file) => n + gzipSync(file.source).length, 0)
    const firstVisibleMs = browserMode
      ? await measureBrowser(
          join(directory, 'out-' + name),
          name === 'operational' ? 'tbody tr' : 'button',
          name === 'operational' ? 32 : undefined,
        )
      : undefined
    results.push({
      name,
      durationMs,
      jsGzipBytes: js,
      cssGzipBytes: css,
      ...(firstVisibleMs === undefined ? {} : { firstVisibleMs }),
    })
  }
  const limits = JSON.parse(await readFile(join(root, 'scripts/benchmark-budgets.json'), 'utf8'))
  for (const value of results) {
    process.stdout.write(JSON.stringify(value) + '\n')
    assert.ok(value.jsGzipBytes <= limits[value.name].js, value.name + ' exceeds JS budget')
    assert.ok(value.cssGzipBytes <= limits[value.name].css, value.name + ' exceeds CSS budget')
  }
  const { Button } = await import(
    pathToFileURL(join(root, 'dist/generated-entrypoints/button.js')).href
  )
  const { DoscientosProvider } = await import(
    pathToFileURL(join(root, 'dist/generated-entrypoints/ui-messages.js')).href
  )
  const { readTableQuery } = await import(
    pathToFileURL(join(root, 'dist/generated-entrypoints/data-table.js')).href
  )
  const markup = renderToString(
    createElement(DoscientosProvider, { locale: 'ca' }, createElement(Button, null, 'Desar')),
  )
  assert.match(markup, /Desar/)
  assert.equal(readTableQuery(new URLSearchParams('table.q=ana'), []).search, 'ana')
  process.stdout.write(
    'SSR and table-query smoke passed. Timings are local build measurements, not user load times.\n',
  )
} finally {
  await browser?.close()
  await rm(directory, { recursive: true, force: true })
}
