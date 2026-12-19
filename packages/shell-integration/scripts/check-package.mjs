// publint and arethetypeswrong on the tarball npm would get: `pnpm pack` applies publishConfig,
// which `attw --pack` (npm pack) would not.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const shell = process.platform === 'win32'
const run = (command, args) => execFileSync(command, args, { stdio: 'inherit', cwd: root, shell })

run('pnpm', ['exec', 'publint', '--pack', 'pnpm', '--strict'])
const out = mkdtempSync(join(tmpdir(), 'shell-integration-'))
try {
  run('pnpm', ['pack', '--pack-destination', out])
  const tarball = readdirSync(out).find((file) => file.endsWith('.tgz'))
  run('pnpm', ['exec', 'attw', join(out, tarball)])
} finally {
  rmSync(out, { recursive: true, force: true })
}
