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
const mode=process.argv[2]
assert(!mode||['--build','--file'].includes(mode),'Use --file with a local response body or omit arguments. Never provide private links.')
if(mode==='--build'){
 writeFileSync('wish-lock.html',block)
 console.log('Built wish-lock.html',hash(block))
}else{
 let html
 if(mode==='--file')html=readFileSync(process.argv[3])
 else{
  const get=async path=>{
   const r=await fetch('https://christmas.anyinkling.com/'+path,{redirect:'error',signal:AbortSignal.timeout(20000)})
   assert.equal(r.status,200)
   return r
  }
  const marker=await (await get('version')).json()
  assert.equal(marker.revision,release.revision,'Unexpected live release')
  const r=await get('')
  assert.equal(r.headers.get('referrer-policy'),'no-referrer')
  const policy=r.headers.get('content-security-policy')
  assert.equal(policy,release.csp,'Content Security Policy differs')
  assert.equal(r.headers.get('x-christmas-revision'),release.revision)
  html=Buffer.from(await r.arrayBuffer())
 }
 assert.equal(hash(html),release.html,'Full page differs from this release')
 assert(html.includes(block),'Encryption source differs')
 console.log('Matched',release.edition,release.revision,release.script)
}
