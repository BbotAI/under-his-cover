import {execFileSync} from 'child_process'; import crypto from 'crypto'; import path from 'path';
const P='..',J=process.env.PJ,A='https://api.cloudflare.com/client/v4/pages/assets/';
const T={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2','.txt':'text/plain','.xml':'application/xml','.webmanifest':'application/manifest+json'};
// Every committed file that belongs to the live site. tools/, README and STATUS never go up.
const files=execFileSync('git',['-C',P,'ls-tree','-r','--name-only','HEAD']).toString().trim().split('\n').filter(f=>/^assets\//.test(f)||(/^[^/]+\.(html|css|js|txt|xml|ico|webmanifest)$/.test(f)));
const m={},up=[];for(const f of files){const v=execFileSync('git',['-C',P,'show','HEAD:'+f],{maxBuffer:1e8}).toString('base64');const k=crypto.createHash('sha256').update(v+f).digest('hex').slice(0,32);m['/'+f]=k;up.push({key:k,value:v,metadata:{contentType:T[path.extname(f)]},base64:true})}
const post=async(u,b)=>{const r=await fetch(A+u,{method:'POST',headers:{Authorization:'Bearer '+J,'content-type':'application/json'},body:JSON.stringify(b)});const j=await r.json();console.error(u,r.status,j.success,JSON.stringify(j.errors))};
// The songs add up, so send in batches of about 20 MB.
let part=[],size=0;for(const u of up){if(part.length&&size+u.value.length>2e7){await post('upload',part);part=[];size=0}part.push(u);size+=u.value.length}await post('upload',part);await post('upsert-hashes',{hashes:Object.values(m)});console.log(JSON.stringify(m));
