import { readPublicApi } from './public-api.mjs'

for (const [name, modules] of await readPublicApi()) {
  process.stdout.write(`@doscientos/ui/${name}\t${modules.join(', ')}\n`)
}
