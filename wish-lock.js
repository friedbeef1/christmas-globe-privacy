// Christmas Globe Web 171226 v7. This file runs unchanged in the page.
globalThis.WishLock = (() => {
 const subtle=crypto.subtle, curve={name:'ECDH',namedCurve:'P-256'}
 const bytes=s=>new TextEncoder().encode(s)
 const random=n=>crypto.getRandomValues(new Uint8Array(n))
 const encode=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 const decode=s=>{
  const u=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
  if(encode(u)!==s)invalid()
  return u
 }
 function invalid(){throw Object.assign(Error('Use the complete original link, including everything after #. Ask the sender for a fresh copy if needed.'),{linkError:true})}
 const fingerprint=async(pub,priv)=>encode(await subtle.digest('SHA-256',bytes(pub+'.'+priv)))
 async function generate(){
  const pair=await subtle.generateKey(curve,true,['deriveBits'])
  const pub=encode(await subtle.exportKey('raw',pair.publicKey))
  const priv=encode(await subtle.exportKey('pkcs8',pair.privateKey))
  return {pub,priv,proof:await fingerprint(pub,priv)}
 }
 const editKey=()=>encode(random(32))
 async function wrappingKey(priv,pub,salt){
  const local=await subtle.importKey('pkcs8',decode(priv),curve,false,['deriveBits'])
  const peer=await subtle.importKey('raw',decode(pub),curve,false,[])
  const shared=await subtle.deriveBits({name:'ECDH',public:peer},local,256)
  const base=await subtle.importKey('raw',shared,'HKDF',false,['deriveKey'])
  return subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:decode(salt),info:bytes('Christmas Globe wish v1')},
   base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 const aes=raw=>subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
 const aad=(pub,n)=>bytes(JSON.stringify([pub,n.from.trim(),n.type.trim(),n.ornament]))
 async function encrypt(key,plain,additionalData){
  const iv=random(12)
  const sealed=await subtle.encrypt({name:'AES-GCM',iv,additionalData},key,plain)
  return encode([...iv,...new Uint8Array(sealed)])
 }
 function decrypt(key,s,additionalData){
  const raw=decode(s)
  return subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData},key,raw.slice(12))
 }
 async function seal(pub,n,edit){
  if(!n.text.trim()||n.text.length>1200||decode(edit).length!==32)invalid()
  const temp=await generate(), salt=encode(random(16)), context=aad(pub,n)
  const key=await wrappingKey(temp.priv,pub,salt)
  const wrapped=await encrypt(key,decode(edit),context)
  const body=await encrypt(await aes(decode(edit)),bytes(n.text.trim()),context)
  return ['v1',temp.pub,salt,wrapped,body].join('.')
 }
 async function open(pub,n,secret,writer=false){
  const [version,peer,salt,wrapped,body,...extra]=n.text.split('.')
  if(version!=='v1'||extra.length)invalid()
  const context=aad(pub,n)
  const raw=writer?decode(secret):await decrypt(await wrappingKey(secret,peer,salt),wrapped,context)
  return new TextDecoder('utf-8',{fatal:true}).decode(await decrypt(await aes(raw),body,context))
 }
 function split(link){
  if(!/^[a-f0-9]{48}(?:\.[A-Za-z0-9_-]{43,300})?$/.test(link))invalid()
  return link.split('.')
 }
 async function request(op,data,send){
  if(op==='schedule')return send(op,{zone:data.zone})
  if(op==='create'){
   const {request,name,sender,group,zone,expected,pair}=data
   const {pub,priv,proof}=pair
   if(!priv||await fingerprint(pub,priv)!==proof)invalid()
   const r=await send(op,{request,name,sender,group,zone,expected,pub,proof,moderated:true})
   return {owner:r.owner+'.'+priv,join:r.join+'.'+pub,gift:r.gift+'.'+priv}
  }
  const [key,secret]=split(data.key)
  const {start,slot,after,ref,index}=data
  let payload={key,start,slot,after,ref,index}
  if(op==='claim')payload.secret=split(data.secret)[0]
  if(op==='thanks')payload={key,text:data.text,remove:data.remove}
  if(op==='add'||op==='update'){
   const [id,edit]=split(data.id)
   const {from,type,ornament,removePhoto,pub}=data
   payload={key,id,from,type,ornament,removePhoto}
   if(pub){
    if(!edit||!secret||secret!==(op==='add'?pub:edit))invalid()
    payload.moderated=data.moderated===true
    payload.sealed=await seal(pub,data,edit)
   }else{
    if(secret||edit)invalid()
    payload.text=data.text
   }
  }
  const v=await send(op,payload)
  if(op!=='view'&&op!=='review')return v
  if(!v.pub){if(secret)invalid();return v}
  if(!secret)invalid()
  if(v.role==='join'){
   if(secret!==v.pub)invalid()
  }else if(v.role!=='edit'){
   if(await fingerprint(v.pub,secret)!==v.proof)invalid()
   if(v.role==='owner'){v.join+='.'+v.pub;v.gift+='.'+secret}
  }
  for(const note of v.note?[v.note]:v.notes||[]){
   if(v.index)continue
   try{note.text=await open(v.pub,note,secret,v.role==='edit')}
   catch{
    if(v.role==='edit')invalid()
    note.text='This wish could not be decrypted. Its contents may have changed.'
   }
  }
  return v
 }
 return Object.freeze({generate,editKey,seal,open,request})
})()
