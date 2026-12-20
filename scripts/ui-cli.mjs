import { spawnSync } from 'node:child_process'
import { access, appendFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { readPublicApi, root } from './public-api.mjs'

const [command, name, category, purpose] = process.argv.slice(2)
const api = await readPublicApi()
const say = (text) => process.stdout.write(text + '\n')
const run = (script, args = []) => {
  const result = spawnSync(process.execPath, [join(root, script), ...args], {
    cwd: root,
    stdio: 'inherit',
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
if (command === 'test') {
  if (!name || !api.has(name)) throw new Error('Usage: pnpm ui:test <public-family>')
  const paths = [
    ...new Set(api.get(name).map((m) => 'src/' + m.slice(0, m.lastIndexOf('/')) + '/')),
  ]
  run('node_modules/vitest/vitest.mjs', ['run', '--project', 'unit', ...paths])
} else if (command === 'doctor') {
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Use Node.js 22 or newer')
  for (const path of [
    'pnpm-lock.yaml',
    'node_modules/typescript/package.json',
    'node_modules/storybook/package.json',
  ]) {
    await access(join(root, path))
  }
  run('scripts/check-architecture.mjs')
  say(
    'Node ' +
      process.version +
      '; ' +
      api.size +
      ' public families. Run pnpm build and pnpm build-storybook for full checks.',
  )
} else if (command === 'new') {
  const categories = ['actions', 'forms', 'navigation', 'overlays', 'data-display', 'feedback']
  if (
    !name ||
    !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) ||
    !category ||
    !categories.includes(category) ||
    !purpose?.trim() ||
    /[|\n\r]/.test(purpose)
  ) {
    throw new Error('Usage: pnpm ui:new <kebab-name> <category> "<purpose>"')
  }
  if (api.has(name)) throw new Error('Public family already exists: ' + name)
  const symbol = name
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('')
  const directory = join(root, 'src/components', category, name)
  await mkdir(directory, { recursive: false })
  const header = category
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ')
  const files = {
    [name + '.tsx']:
      `import type { ComponentProps } from 'react'\n\nimport { cn } from '../../../utils/cn'\n\n/** ${purpose.replaceAll('*/', '* /')} */\nexport function ${symbol}({ className, ...props }: ComponentProps<'div'>) {\n  return <div data-slot="${name}" className={cn(className)} {...props} />\n}\n`,
    [name + '.stories.tsx']:
      `import type { Meta, StoryObj } from '@storybook/react-vite'\n\nimport { ${symbol} } from './${name}'\n\nconst meta = { title: 'Components/${header}/${symbol}', component: ${symbol}, args: { children: 'Example' } } satisfies Meta<typeof ${symbol}>\nexport default meta\nexport const Default: StoryObj<typeof meta> = {}\n`,
    [name + '.test.tsx']:
      `import { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\n\nimport { ${symbol} } from './${name}'\n\nit('renders its content', () => {\n  render(<${symbol}>Example</${symbol}>)\n  expect(screen.getByText('Example')).toBeTruthy()\n})\n`,
  }
  for (const [file, contents] of Object.entries(files))
    await writeFile(join(directory, file), contents, { flag: 'wx' })
  await appendFile(
    join(root, 'src/index.ts'),
    "export * from './components/" + category + '/' + name + '/' + name + "'\n",
  )
  await appendFile(join(root, 'docs/component-guide.tsv'), name + '|' + purpose + '|utils\n')
  run('scripts/generate-entrypoints.mjs')
  run('node_modules/oxfmt/bin/oxfmt', [
    '-c',
    'node_modules/@doscientos/configs/oxfmt.json',
    '--write',
    directory,
  ])
  say('Created ' + symbol + '. Complete its actual API, states and tests before release.')
} else if (command === 'check') {
  run('scripts/check-architecture.mjs')
  run('scripts/generate-entrypoints.mjs')
  run('scripts/generate-docs.mjs')
} else {
  throw new Error('Commands: new, doctor, test, check')
}
