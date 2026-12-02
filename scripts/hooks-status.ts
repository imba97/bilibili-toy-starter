import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import process from 'node:process'

const result = spawnSync('git', [
  'rev-parse',
  '--path-format=absolute',
  '--git-path',
  'hooks/pre-commit'
], { encoding: 'utf8' })

if (result.error || result.status !== 0) {
  console.error(result.error?.message ?? result.stderr.trim())
  process.exitCode = result.status ?? 1
} else {
  const path = result.stdout.trim()
  const status = existsSync(path) ? 'installed' : 'missing'
  console.log(`pre-commit ${status} (${path})`)
}
