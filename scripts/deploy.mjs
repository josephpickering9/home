// Copies dist/ to DEPLOY_PATH (from .env), e.g. HA's config share over Samba.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { loadEnv } from 'vite'

function fail(message) {
  console.error(message)
  process.exit(1)
}

const target = loadEnv('production', process.cwd(), '').DEPLOY_PATH
if (!target) fail('DEPLOY_PATH is not set in .env')
if (!existsSync('dist/index.html')) fail('dist/ is missing. Run `npm run build` first.')
// Guards against writing into an empty mount point when the share is not mounted.
if (!existsSync(dirname(resolve(target)))) {
  fail(dirname(resolve(target)) + ' does not exist. Is the share mounted?')
}

const files = readdirSync('dist', { recursive: true }).filter((file) =>
  statSync(join('dist', file)).isFile(),
)
// The entry points go last, so the panel never sees them before their assets.
const last = ['index.html', 'version.json']
files.sort((a, b) => last.indexOf(a) - last.indexOf(b))

for (const file of files) {
  const to = join(target, file)
  mkdirSync(dirname(to), { recursive: true })
  // Plain read/write: fs.copyFile can fail on SMB mounts.
  writeFileSync(to, readFileSync(join('dist', file)))
}
console.log('Copied ' + files.length + ' files to ' + target)
