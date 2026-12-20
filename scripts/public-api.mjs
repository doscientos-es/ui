import { readFile, access } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))

// The explicit root barrel is the public contract. Derive subpaths from it,
// never from a directory scan (which would expose private implementation files).
export async function readPublicApi() {
  const source = await readFile(join(root, 'src/index.ts'), 'utf8')
  const entries = new Map()
  for (const [index, raw] of source.split('\n').entries()) {
    const line = raw.trim()
    if (!line || line.startsWith('//')) continue
    const match = /^export \* from '\.\/([a-z0-9/-]+)'$/.exec(line)
    if (!match) throw new Error(`Invalid public export on line ${index + 1}: ${line}`)
    const module = match[1]
    const parts = module.split('/')
    const layer = parts[0]
    const name =
      layer === 'hooks' || module === 'foundations/action-ripple'
        ? 'hooks'
        : layer === 'utils'
          ? 'utils'
          : layer === 'components'
            ? parts[2]
            : layer === 'patterns' || layer === 'foundations'
              ? parts[1]
              : undefined
    if (!name || name === 'shared') throw new Error(`Unknown public family: ${module}`)
    if (entries.get(name)?.includes(module)) throw new Error(`Duplicate public module: ${module}`)
    const file = join(root, 'src', module)
    await access(file + '.ts').catch(() => access(file + '.tsx'))
    const modules = entries.get(name) ?? []
    modules.push(module)
    entries.set(name, modules)
  }
  return new Map([...entries].sort(([a], [b]) => a.localeCompare(b)))
}
