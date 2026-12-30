import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const ID='io.github.narski00.biblereader', adb=(...a)=>execFileSync(process.env.ADB,a,{maxBuffer:5e7}), sh=(...a)=>String(adb('shell',...a)).trim(), W=ms=>new Promise(r=>setTimeout(r,ms));
const mine=()=>{ if(!/topResumedActivity[^\n]*io\.github\.narski00\.biblereader/.test(sh('dumpsys','activity','activities'))) throw new Error('Another app is in front: stopped'); };
sh('am','start','-W','-n',ID+'/.MainActivity'); await W(1500); mine(); adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+sh('pidof',ID));
const page=(await(await fetch('http://127.0.0.1:9222/json',{signal:AbortSignal.timeout(3000)})).json()).find(x=>x.type==='page'), ws=new WebSocket(page.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const wait=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data); wait.get(m.id)?.(m.result)}; const cdp=(method,params={})=>new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method,params}))}); const js=async x=>{const r=await new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true}}))}); return r.exceptionDetails?'!! '+r.exceptionDetails.exception?.description:r.result?.value};

 await js(`window.spot=(k,j,dx=0,dy=0)=>{const p=P.find(p=>p.texts.includes(k)),R=p.el.getBoundingClientRect(); let c=0; for(const e of p.run.querySelectorAll('.t.'+TEXTS[k].l+' .ws')){const r=document.createRange();let a=0;const at=o=>{const t=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while((n=t.nextNode())&&n.length<=o)o-=n.length;return [n,o]};for(const w of e.words){a+=w.pre?.length??0;const [n,s]=at(a);r.setStart(n,s);r.setEnd(n,s+w[0].length);a+=w[0].length+(w.post?.length??0)+w[4].length;const q=r.getClientRects()[0];if(q&&q.top>R.top+55&&q.bottom<R.bottom-30&&c++===j)return [q.left+q.width/2+dx,dy?q.bottom+dy:q.top+q.height/2,w[0],q.width]}}}`);

const [sw,shh]=sh('wm','size').match(/(\d+)x(\d+)\s*$/).slice(1).map(Number); mine();
await js(`window.CAL=null; addEventListener('pointerdown',e=>{CAL=[e.clientX,e.clientY,devicePixelRatio]},{capture:true}); closeSheet(); S.texts=['KR38']; await go('John',3,1)`); await W(800); sh('input','tap',String(sw>>1),String(shh>>1)); await W(700); const c=await js('return CAL'), ox=(sw>>1)-c[0]*c[2], oy=(shh>>1)-c[1]*c[2];
const tap=(x,y)=>{mine(); sh('input','tap',String(Math.round(ox+x*c[2])),String(Math.round(oy+y*c[2])))}, hold=(x,y)=>{mine(); const a=String(Math.round(ox+x*c[2])),b=String(Math.round(oy+y*c[2])); sh('input','swipe',a,b,a,b,'700')};
let bad=0; const ok=(n,g,i='')=>{console.log(g?'ok  ':'FAIL',n,i); if(!g)bad++};
for(const [k,b,ch] of [['SBL','John',3],['WLC','Ps',23]]){
 await js(`closeSheet(); bar(true); S.texts=['${k}']; await go('${b}',${ch},1)`); await W(1200); let good=0; const N=8;
 for(let j=0;j<N;j++){ const s=await js(`return spot('${k}',${j*3})`); tap(s[0],s[1]); await W(350); const g=await js(`const w=document.querySelector('.w.on'),r=w?.getClientRects()[0]; return [w?.textContent,$('#pop').hidden,$('#pop').innerText.length,r?r.top+r.height/2:-1]`); if(g[0]===s[2]&&!g[1]&&g[2]>5&&Math.abs(g[3]-s[1])<1.5)good++; else console.log('  ',s,g); await js('closePop()'); }
 ok(k+': tapped word opens its own gloss',good===N,good+'/'+N);
 let s=await js(`return spot('${k}',5)`); hold(s[0],s[1]); await W(500); ok(k+': long press gives the full entry and it stays',await js(`return !$('#sheet').hidden&&$('#sheet').innerText.length>30`)); await js('closeSheet()'); await W(200);
 s=await js(`return spot('${k}',5)`); tap(s[0],s[1]); await W(300); sh('input','swipe','540','1300','540','900','200'); await W(300); ok(k+': scrolling closes the gloss',await js(`return $('#pop').hidden`));
 tap(4,350); await W(300); ok(k+': margin hides the bar',await js(`return !S.bar`)); await js('bar(true)');
}
await js(`S.texts=['KR38']; go('Luke',1,1)`); ws.close(); adb('forward','--remove','tcp:9222'); console.log(bad?bad+' failed':'all passed');
