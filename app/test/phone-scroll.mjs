import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const ID='io.github.narski00.biblereader', adb=(...a)=>execFileSync(process.env.ADB,a,{maxBuffer:5e7}), sh=(...a)=>String(adb('shell',...a)).trim(), W=ms=>new Promise(r=>setTimeout(r,ms));
const mine=()=>{ if(!/topResumedActivity[^\n]*io\.github\.narski00\.biblereader/.test(sh('dumpsys','activity','activities'))) throw new Error('Another app is in front: stopped'); };
sh('am','start','-W','-n',ID+'/.MainActivity'); await W(1500); mine(); adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+sh('pidof',ID));
const page=(await(await fetch('http://127.0.0.1:9222/json',{signal:AbortSignal.timeout(3000)})).json()).find(x=>x.type==='page'), ws=new WebSocket(page.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const wait=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); wait.get(m.id)?.(m.result)}; const js=async x=>{const r=await new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true}}))}); return r.exceptionDetails?'!! '+r.exceptionDetails.exception?.description:r.result?.value};
if(!await js(`return !!TEXTS['m:FinPR92']`)){ await js(`document.querySelector('#bTxt').click(); document.querySelector('[data-lib]').click()`); for(let i=0;i<40&&!await js(`return !!document.querySelector('.lg')`);i++)await W(250); await js(`document.querySelector('[data-dl=FinPR92]').click()`); for(let i=0;i<80&&!await js(`return !!TEXTS['m:FinPR92']`);i++)await W(250); }
console.log('KR92', await js(`return [!!TEXTS['m:FinPR92'], ...SRC.LOG.filter(x=>/FinPR92/.test(x[0])).map(x=>x.join(' '))].join(' | ')`));
console.log('align', await js(`const o=[]; for(const [b,c,v] of [['Joel',3,1],['Mal',4,1],['Ps',51,1],['Gen',32,1]]) o.push(b+c+':'+v+' '+(await Promise.all(['KR38','m:FinPR92','m:KJV','WLC'].map(async t=>(await verses(t,b,c)).filter(y=>y[0]===v).map(y=>y[1]).join('+')))).join(' / ')); return o.join('  ')`));
for(const [name,texts,b,c] of [['one text','KR38','Matt',27],['KR92 + KJV','m:FinPR92,m:KJV','Matt',27],['KR92 + Greek','m:FinPR92,SBL','Mark',15]]){
 await js(`closeSheet(); S.texts='${texts}'.split(','); go('${b}',${c},1)`); await W(3000);
 await js(`window.F=[]; window.RUN=true; window.GAP=[]; let l=performance.now(); (function f(t){F.push(t-l); l=t; if(P.length>1){const a=P[0].where(),z=P[1].where(); if(a&&z&&a.b===z.b&&a.c===z.c)GAP.push(Math.abs(a.v-z.v))} if(RUN)requestAnimationFrame(f)})(l)`);
 for(let i=0;i<9;i++){ mine(); sh('input','swipe','540','1000','540','450','90'); await W(350); } await W(700); for(let i=0;i<3;i++){ mine(); sh('input','swipe','540','500','540','1050','90'); await W(350); }
 console.log(name, await js(`RUN=false; const f=F.slice(3).sort((a,b)=>a-b), q=x=>f[Math.min(f.length-1,f.length*x|0)].toFixed(1); return ['frames',f.length,'median',q(.5),'95%',q(.95),'99%',q(.99),'max',q(1),'over 34 ms:',f.filter(x=>x>34).length,'| verse gap max',GAP.length?Math.max(...GAP):'-','| at',P.map(p=>{const w=p.where();return w.b+w.c+':'+w.v}).join(' ')].join(' ')`));
}
console.log(await js(`return SRC.LOG.slice(-14).map(x=>x[1]+' ms '+x[0]).join('\\n')`));
await js(`S.texts=['KR38']; go('Luke',1,1)`); ws.close(); adb('forward','--remove','tcp:9222');
