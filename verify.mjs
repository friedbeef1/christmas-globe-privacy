// No packages or account required. Never supply a private gift link.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const hash=data=>createHash('sha256').update(data).digest('hex')
const release=JSON.parse(read('release.json'))
const source=read('wish-lock.js')
assert.equal(hash(source),release.script)
const block='<script id="wish-lock">'+source+'</script>'
if(process.argv[2]==='--build'){
 writeFileSync('wish-lock.html',block)
 console.log('Built wish-lock.html',hash(block))
}else{
 let html
 if(process.argv[2]==='--file')html=readFileSync(process.argv[3])
 else{
  const r=await fetch('https://christmas.anyinkling.com/',{redirect:'error'})
  assert(r.ok)
  assert.equal(r.headers.get('x-christmas-revision'),release.revision)
  html=Buffer.from(await r.arrayBuffer())
 }
 assert.equal(hash(html),release.html,'Full page differs from this release')
 assert(html.includes(block),'Encryption source differs')
 console.log('Matched',release.edition,release.revision,release.script)
}
