import {execFileSync} from 'child_process'; import crypto from 'crypto'; import path from 'path'; import {files} from './files.mjs';
const P='..',J=process.env.PJ,A='https://api.cloudflare.com/client/v4/pages/assets/';
const T={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain','.xml':'application/xml','.webmanifest':'application/manifest+json'};
const m={},up=[];for(const f of files){const v=execFileSync('git',['-C',P,'show','HEAD:'+f],{maxBuffer:1e8}).toString('base64');const k=crypto.createHash('sha256').update(v+f).digest('hex').slice(0,32);m['/'+f]=k;up.push({key:k,value:v,metadata:{contentType:T[path.extname(f)]},base64:true})}
const post=async(u,b)=>{const r=await fetch(A+u,{method:'POST',headers:{Authorization:'Bearer '+J,'content-type':'application/json'},body:JSON.stringify(b)});const j=await r.json();console.error(u,r.status,j.success,JSON.stringify(j.errors))};
await post('upload',up);await post('upsert-hashes',{hashes:Object.values(m)});console.log(JSON.stringify(m));
