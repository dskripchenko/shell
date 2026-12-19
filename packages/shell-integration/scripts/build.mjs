// The package for npm: ESM and CommonJS bundles (the shells' scripts inside as text) and types.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
rmSync(dist, { recursive: true, force: true })
const common = {
  entryPoints: [join(root, 'src', 'index.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  loader: { '.zsh': 'text', '.bash': 'text', '.ps1': 'text' },
  packages: 'external',
  logLevel: 'warning',
}
await build({ ...common, format: 'esm', outfile: join(dist, 'index.mjs') })
await build({ ...common, format: 'cjs', outfile: join(dist, 'index.cjs') })
execFileSync('npx', ['tsc', '-p', join(root, 'tsconfig.build.json')], { stdio: 'inherit', cwd: root, shell: process.platform === 'win32' })
// tsc keeps the sources' extensionless imports, which node16/nodenext cannot resolve;
// the .d.cts twins give require() its own CommonJS types.
const relative = /(from\s+|import\()(['"])(\.\.?\/[^'"]+?)\2/g
for (const name of readdirSync(dist).filter((file) => file.endsWith('.d.ts'))) {
  const text = readFileSync(join(dist, name), 'utf8')
  writeFileSync(join(dist, name), text.replace(relative, '$1$2$3.js$2'))
  writeFileSync(join(dist, name.replace(/\.d\.ts$/, '.d.cts')), text.replace(relative, '$1$2$3.cjs$2'))
}
console.log('built', dist)
