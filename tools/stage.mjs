// Copies the last commit's site files into tools/site/, ready for Firebase Hosting.
import {execFileSync} from 'child_process'; import fs from 'fs'; import path from 'path'; import {files} from './files.mjs';
fs.rmSync('site',{recursive:true,force:true});
for(const f of files){fs.mkdirSync(path.dirname('site/'+f),{recursive:true});fs.writeFileSync('site/'+f,execFileSync('git',['-C','..','show','HEAD:'+f],{maxBuffer:1e8}))}
console.log(files.length+' files ready');
