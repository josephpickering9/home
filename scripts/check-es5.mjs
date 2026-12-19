// Fails the build if anything shipped to the iPad is not ES5 syntax.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { parse } from 'acorn'

function fail(message) {
  console.error('ES5 check failed: ' + message)
  process.exit(1)
}

const scripts = readdirSync('dist', { recursive: true })
  .filter((file) => file.endsWith('.js'))
  .map((file) => 'dist/' + file)
if (!scripts.length) fail('no JavaScript found in dist/. Run `npm run build`.')

execFileSync('node_modules/.bin/es-check', ['es5', ...scripts], { stdio: 'inherit' })

const html = readFileSync('dist/index.html', 'utf8')
if (/type=["']module["']|rel=["']modulepreload["']/.test(html)) {
  fail('index.html references ES modules')
}
for (const [, code] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
  if (!code.trim()) continue
  try {
    parse(code, { ecmaVersion: 5 })
  } catch (error) {
    fail('inline script in index.html: ' + error.message)
  }
}
console.log('index.html: inline scripts are ES5, no module scripts')
