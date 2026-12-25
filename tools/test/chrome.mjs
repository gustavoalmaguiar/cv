// Every script starts Chrome through here. Puppeteer only removes its own profile when the browser is closed, so a
// timeout or a page error used to leave one behind each time. This one is removed however the script ends, and with
// `pipe` Chrome quits if the script is killed.
import fs from 'fs';import os from 'os';import path from 'path';import {execFileSync} from 'child_process';
const PREFIX='cv-chrome-';
const remove=d=>{try{fs.rmSync(d,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{}};
const alive=pid=>{try{process.kill(pid,0);return true;}catch(e){return e.code==='EPERM';}};
// a script that was force-killed could not clean up: the next one does, unless its Chrome is still running
const sweep=()=>{const t=os.tmpdir(),old=fs.readdirSync(t).filter(n=>n.startsWith(PREFIX)&&!alive(+n.slice(PREFIX.length).split('-')[0]));if(!old.length)return;
  let ps;try{ps=execFileSync('ps',['-Ao','command'],{maxBuffer:1<<26}).toString();}catch{return;}for(const n of old)if(!ps.includes(n))remove(path.join(t,n));};
export async function launch(puppeteer,options){sweep();const dir=fs.mkdtempSync(path.join(os.tmpdir(),`${PREFIX}${process.pid}-`));
  let b;try{b=await puppeteer.launch({...options,pipe:true,userDataDir:dir});}catch(e){remove(dir);throw e;}
  // added after Puppeteer's own exit handler, so Chrome is already killed when this runs
  process.on('exit',()=>remove(dir));return b;}
