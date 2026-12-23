import {readFile, readdir, rm, writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

execFileSync('npm', ['run','build'], {stdio:'inherit',env:{...process.env,VITE_CONTACT_MODE:'email'}})
await rm('dist/api',{recursive:true,force:true})
await rm('dist/.htaccess',{force:true})
const files = await readdir('dist',{recursive:true,withFileTypes:true})
for (const file of files) {
  assert(!file.isSymbolicLink() && !file.name.startsWith('.'), file.name)
  if (!file.isFile()) continue
  assert.match(file.name,/\.(?:js|css|svg|webp|png|html|txt|xml|ico|woff2?)$/i)
  if (/\.(js|html|xml|txt)$/.test(file.name)) {
    const body=await readFile(file.parentPath+'/'+file.name,'utf8')
    assert.doesNotMatch(body,/luminarimarketing\.com/i,file.name)
  }
}
const contact=await readFile('dist/contact/index.html','utf8')
assert.match(contact,/mailto:dlamini\.sibahle@luminaricollective\.com\?subject=/)
assert.match(contact,/mailto:mndebele\.nondumiso@luminaricollective\.com/)
assert.doesNotMatch(contact,/<form\b/i)
assert.match(await readFile('dist/sitemap.xml','utf8'),/<loc>https:\/\/luminaricollective\.com\/contact\/<\/loc>/)
await writeFile('dist/release.txt',(process.env.GITHUB_SHA || 'local')+'\n')
