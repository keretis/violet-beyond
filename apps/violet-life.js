// Violet Life · local companions and arcade. Uses the existing IndexedDB backup store.
(() => {
'use strict';
const host=document.getElementById('violet-life');
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box}
dialog{--bg:#faf7ff;--ink:#322345;--mut:#746584;--soft:#eee6fc;--card:#fffc;--accent:#7145ba;--btn:#fff;--edge:#71549020;--hot:#df7655;--ok:#298573;inset:0;position:fixed;padding:0;margin:auto;border:none;width:min(100%,500px);height:100dvh;max-width:none;max-height:none;color:var(--ink);background:var(--bg);font:14px/1.5 "Microsoft YaHei UI",system-ui,sans-serif;overflow:hidden;outline:none;color-scheme:light}
dialog::backdrop{background:#19102e99;backdrop-filter:blur(10px)}
dialog.dark,dialog.arena{--bg:#1e1830;--ink:#f7f1ff;--mut:#c3b4da;--soft:#393050;--card:#2b2241;--edge:#dcc2ff21;--accent:#c4a5ff;--btn:#271341;--ok:#70e6c5;color-scheme:dark}
dialog.arena{--bg:#100f20;--soft:#292641;--card:#1c1b32;--edge:#b8b3ff25;--accent:#85f5d3;--btn:#0e2826;--mut:#beb9e0;--hot:#ffa3bb;background:radial-gradient(ellipse at 60% 12%,#33245d,transparent 50%),var(--bg)}
@media(min-width:550px) and (min-height:680px){dialog{height:min(94dvh,890px);border-radius:30px;box-shadow:0 25px 80px #0f072755}}
button,input,select{font:inherit;color:inherit;min-width:0}
button,select{border:0;background:var(--soft);cursor:pointer;touch-action:manipulation}
button{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 13px;font-weight:600;border-radius:15px;transition:transform .14s,background .15s;line-height:1.45}
button:hover{filter:brightness(1.06)}button:active{transform:scale(.96)}button:disabled{cursor:default;opacity:.48}
button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
header,.row,.spread,.actions,.tabs{display:flex;align-items:center;gap:10px}
header,.spread{justify-content:space-between}
header{padding:calc(12px + env(safe-area-inset-top)) 18px 12px}
header strong{font-size:16px;letter-spacing:.06em}
header button{font-size:13px;padding:8px 13px;border-radius:22px}
header .back{background:transparent;padding-left:0}
.shell{height:100%;display:flex;flex-direction:column}
main{overflow:auto;overscroll-behavior:contain;padding:2px 18px calc(25px + env(safe-area-inset-bottom));scrollbar-width:thin;scrollbar-color:var(--edge) transparent;flex:1}
section{border-radius:22px;border:1px solid var(--edge);background:var(--card);padding:16px;margin-top:14px}
h1,h2,p{margin:0}h1{font-size:23px;line-height:1.35;overflow-wrap:anywhere}h2{font-size:16px}
p,small,.mut{color:var(--mut);font-size:13px}small{font-size:12px}
label{display:block;font-weight:600;margin:12px 0 6px}
input,select{width:100%;padding:11px 12px;border-radius:13px;background:var(--bg);border:1px solid var(--edge);outline:0;font-size:16px}
select{font-size:14px}
.cta{display:flex;background:var(--accent);color:var(--btn);font-size:16px;width:100%;margin-top:15px;padding:13px}
.pill{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;font-weight:600;font-size:12px;background:var(--soft);border-radius:20px;white-space:nowrap}
.art{position:relative;border-radius:24px;overflow:hidden;line-height:0;background:#ded2fd}
.art>svg,.avatar svg{width:100%;display:block;height:auto}
.art .pill{position:absolute;top:13px;left:13px;color:#563675;background:#fffD;line-height:1.45}
.art .touch{position:absolute;inset:12% 30% 4%;cursor:pointer;background:none}
.art .touch:focus-visible{outline-offset:-6px}
.eyebrow{color:var(--accent);letter-spacing:.2em;font:bold 11px/1.6 ui-monospace,monospace}
.tabs,.actions{margin-top:12px;gap:8px}.tabs button,.actions button{flex:1;font-size:13px;padding:10px 3px;white-space:nowrap}
.tabs button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--accent);color:var(--accent);background:var(--card)}
.actions button{flex-direction:column;gap:5px;background:var(--soft);min-height:70px}
.actions svg,button>svg{width:23px;height:23px;color:var(--accent);flex:none}
.actions button:last-child{background:var(--accent);color:var(--btn)}.actions button:last-child svg{color:inherit}
.meters{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:15px 0}
.meters b{font-size:13px}.meters .spread{gap:3px}
.track{height:7px;background:var(--soft);border-radius:10px;margin-top:6px;overflow:hidden}
.track i{display:block;height:100%;border-radius:10px;background:var(--accent)}
.log{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--edge);overflow-wrap:anywhere;font-size:13px}
.log:last-child{border:0;padding-bottom:0}.log small{flex:none}.log b{margin-left:auto}
.copy{margin-top:10px;font-size:13px;line-height:1.7}.name{max-width:72%}
.note{min-height:42px;padding:11px 14px;border-radius:16px;margin-top:10px;background:var(--soft);font-size:13px;overflow-wrap:anywhere}
.accent{color:var(--accent)}.arena .art{background:#221d44}
.arena h1{font-size:24px}.arena .tabs{margin-top:8px}
.modes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.modes button{text-align:left;align-items:flex-start;flex-direction:column;background:var(--card);border:1px solid var(--edge);padding:13px}
.modes button[aria-pressed=true]{border-color:var(--accent);background:#183136}
.modes small{font-weight:400}
.board{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;width:min(100%,46dvh);margin:16px auto;touch-action:none;user-select:none}
.board button{aspect-ratio:1;border-radius:18%;background:linear-gradient(145deg,#322d52,#211f39);border:1px solid #474268;font:bold 18px ui-monospace,monospace;color:#918bb9;position:relative}
.board button.lit{background:var(--accent);box-shadow:0 0 18px #67edda70;color:#0d2d2c}
.board button.wrong{background:#ed7499;color:#391831}
.board button svg{width:48%;height:48%;color:inherit}
.big{font:bold 32px/1.3 ui-monospace,monospace;letter-spacing:-1px}
.center{text-align:center}.nowrap{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.message{position:absolute;inset:auto 20px 24px;padding:12px 16px;background:#743043;color:white;border-radius:16px;z-index:2}
@keyframes hop{35%{transform:translateY(-11px) rotate(3deg)}75%{transform:translateY(1px) rotate(-2deg)}}
@keyframes blink{0%,89%,96%,100%{transform:scaleY(1)}93%{transform:scaleY(.09)}}
@keyframes bob{50%{transform:translateY(-3px)}}
@media(prefers-reduced-motion:no-preference){.eyes{transform-box:fill-box;transform-origin:center;animation:blink 5s infinite}.boop{animation:hop .5s ease}.float{animation:bob 3.6s ease-in-out infinite}}
@media(max-width:360px){main{padding-inline:11px}section{padding:12px}.meters{gap:7px}.tabs button,.actions button{font-size:12px}header{padding-inline:12px}}
</style><dialog aria-label="紫罗兰"><div class="shell"><header></header><main></main></div><div hidden class="message" role="alert"></div></dialog>`;
const q=s=>root.querySelector(s), dialog=q('dialog'), main=q('main');
const html=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icons={
 feed:'M2 11h20q-1 9-10 9T2 11ZM6 11a4 4 0 0 1 3-5 4 4 0 0 1 7 1q4 0 3 4',
 fun:'M12 21a9 9 0 1 1 .01 0ZM5 6q9 0 13 13M5 18Q7 8 18 5',
 rest:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12ZM15 4h5l-5 6h5',
 snack:'M12 3a9 9 0 1 0 9 9q-4 0-4-4-5 0-5-5ZM8 10h.5m4 5h.5M7 15h.5',
 star:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(id,t,cls='',extra='')=>`<button type="button" data-do="${id}" class="${cls}" ${extra}>${t}</button>`;
const choices=(id,items,n)=>`<div class="tabs">${items.map((t,i)=>btn(id+i,t,'',`aria-pressed="${n===i}"`)).join('')}</div>`;
const kinds=['奶油猫','垂耳兔','焦糖犬'], hats=['自然','蝴蝶结','小皇冠','星星帽'],levels=[0,2,3,5];
const names=['奶芙','云朵','布丁'],modes=['星点速击','记忆回路'],tiers=['休闲','标准','高手'];
function petArt(p,joy=false){
 const k=p.kind, fur=['#fff1d9','#fff9fa','#f5ba74'][k],patch=['#efad6b','#fdc4d2','#9d593d'][k];
 const ears=[
 'M-44-24Q-50-66-38-65L-10-45M44-24Q50-66 38-65L10-45',
 'M-22-38Q-52-74-65-24Q-74 27-54 15L-35-9M22-38Q52-74 65-24Q74 27 54 15L35-9',
 'M-24-40Q-62-49-60-3Q-57 16-41 6L-27-20M24-40Q62-49 60-3Q57 16 41 6L27-20'
 ][k];
 return `<g stroke="#5b3a4d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="${fur}">
 <path d="M25 40Q62 47 58 22Q52 9 46 24Q43 35 28 28Z" fill="${patch}"/>
 <path d="M-28 5Q-50 54-16 53H17Q49 53 28 5Z"/>
 <ellipse cy="34" rx="19" ry="17" fill="#fffaf5" stroke="none"/>
 <ellipse cx="-24" cy="47" rx="14" ry="8"/><ellipse cx="24" cy="47" rx="14" ry="8"/>
 <path d="${ears}" fill="${k===1?fur:patch}"/>
 <path d="M-45-9Q-44-46 0-46Q44-46 45-9Q51 21 0 21Q-51 21-45-9Z"/>
 <g stroke="none">
 ${k===0?'<path d="M-35-31Q-24-46 1-44Q0-24-35-31" fill="#efad6b"/>':k===2?'<ellipse cy="3" rx="21" ry="13" fill="#fff0d6"/>':'<path d="M-46-30Q-65-17-57 0M46-30Q65-17 57 0" stroke="#ffcdde" stroke-width="7"/>'}
 <ellipse cx="-28" cy="1" rx="8" ry="4" fill="#ffabb2"/><ellipse cx="28" cy="1" rx="8" ry="4" fill="#ffabb2"/></g>
 ${joy?'<path d="M-23-6q5-8 10 0m26 0q5-8 10 0" fill="none"/>':'<g class="eyes" fill="#452f43"><ellipse cx="-18" cy="-7" rx="3" ry="4"/><ellipse cx="18" cy="-7" rx="3" ry="4"/></g>'}
 <path d="M-3-2H3L0 1Z" fill="#673b52"/><path d="M-8 3Q-5 9 0 3Q5 9 8 3" fill="none"/>
 ${k?'':'<path d="M-37-3l-13-3m14 9-13 3M37-3l13-3M36 3l13 3"/>'}
 ${['','<path d="M0 26q-24-17-20 5 1 9 20-2 20 13 20-2-1-12-20-1" fill="#f28ba1"/><circle cy="27" r="5" fill="#ffdb8e"/>','<path d="M-18-43l-5-20 14 9 9-16 10 16 14-9-6 20Z" fill="#ffd967"/><circle cy="-52" r="3" fill="#ff879e"/>','<path d="M-25-42Q-10-68 10-76L25-42Z" fill="#9468d8"/><path d="M7-86l4 8 8 1-7 6 2 8-7-4-7 4 1-8-6-6 8-1Z" fill="#ffde75"/>'][p.hat]}
 </g>`;
}
function room(p,joy=false){
 const night=dialog.classList.contains('dark');
 return `<div class="art"><svg viewBox="0 0 400 222" role="img" aria-label="窗边的${kinds[p.kind]}">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${night?'#403776':'#a4cffa'}"/><stop offset="1" stop-color="${night?'#b990bd':'#ffe9df'}"/></linearGradient>
 <pattern id="wall" width="31" height="34" patternUnits="userSpaceOnUse"><path d="M15 10l2 4 4 2-4 1-2 5-1-5-4-1 4-2Z" fill="#fff" opacity=".28"/></pattern></defs>
 <path fill="${night?'#5a466d':'#ebd6ef'}" d="M0 0h400v222H0Z"/><path fill="url(#wall)" d="M0 0h400v222H0Z"/>
 <g stroke="#fff5ea" stroke-width="8"><rect x="99" y="-16" width="202" height="144" rx="13" fill="url(#sky)"/><path d="M200 0v120M99 55h202"/></g>
 <circle cx="260" cy="30" r="15" fill="#fff5b9"/><path d="M103 113q28-47 76-14t118-21v46H103Z" fill="#a59edc"/>
 <path d="M103 120q36-18 91-5t103-12v21H103Z" fill="#877fb5"/>
 <path d="M0 157H400V222H0Z" fill="${night?'#926e86':'#e6bba6'}"/><path d="M0 156h400" stroke="#fff1e5" stroke-width="7"/>
 <g fill="#a587cd" stroke="#8667b2" stroke-width="2"><path d="M73-5H138Q134 52 100 85L125 141H67Z"/><path d="M327-5H262Q266 52 300 85L275 141H333Z"/></g>
 <path d="M72 85l31 1m194 0 31-1" stroke="#ffcf87" stroke-width="7"/>
 <path d="M50 129Q4 120 15 95Q46 88 50 129Q32 75 58 74Q79 77 50 129Q70 88 87 104Q93 121 50 129" fill="#579585"/>
 <path d="M26 125H76L68 168H34Z" fill="#fff1d5"/><path d="M24 129h54" stroke="#deb596" stroke-width="6"/>
 <g stroke="#704e7e" stroke-width="2"><rect x="318" y="142" width="68" height="22" rx="6" fill="#9c8ad1"/><rect x="327" y="125" width="63" height="17" rx="5" fill="#ffbd96"/><path d="M340 125v-17q0-15 15-15t15 15v17Z" fill="#fff4c5"/></g>
 <ellipse cx="200" cy="188" rx="121" ry="24" fill="#a96c8455"/><ellipse cx="200" cy="181" rx="111" ry="23" fill="#d293ae"/><ellipse cx="200" cy="175" rx="112" ry="23" fill="#ffdee0"/>
 <ellipse cx="200" cy="175" rx="101" ry="18" fill="none" stroke="#e7a8bd" stroke-width="2" stroke-dasharray="5 4"/>
 <g transform="translate(200 123)"><g class="${joy?'boop':'float'}">${petArt(p,joy)}</g></g>
 ${joy?'<path fill="#ff6085" d="M257 71c-26-15-8-30 0-20 9-10 26 5 0 20Z"/>':''}</svg>
 ${p.name?`<span class="pill">陪伴第 ${Math.max(1,Math.floor((Date.now()-p.born)/86400000)+1)} 天</span>`+btn('pat','','touch','aria-label="摸摸头"'):''}</div>`;
}
const key='violet_life_v1';
const base=()=>({pet:null,snacks:2,log:[],history:[],best:{}});
let data=base(),friends=[],page='',kind=0,mode=0,tier=0,opponent='',match=null,notice='',busy=false,errorTimer;
const level=p=>Math.floor(p.xp/100)+1;
function age(d){
 const p=d.pet;if(!p)return;
 const n=Math.floor((Date.now()-p.last)/3600000);
 if(n>0){p.food=Math.max(0,p.food-n*3);p.mood=Math.max(0,p.mood-n*2);p.energy=Math.min(100,p.energy+n*6);p.last+=n*3600000}
}
function save(change){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('apiSettings','readwrite'),store=tx.objectStore('apiSettings'),r=store.get(key);
  let next;
  tx.onabort=()=>reject(tx.error||Error('write'));
  tx.oncomplete=()=>{data=next;resolve()};
  r.onsuccess=()=>{
   next=r.result?.v||base();age(next);change(next);
   store.put({id:key,v:next,updated:Date.now()});
  };
 });
}
function log(d,text){d.log.unshift({time:Date.now(),text});d.log.length=Math.min(20,d.log.length)}
const stamp=t=>new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
function error(t){
 const el=q('.message');el.hidden=false;el.textContent=t;
 clearTimeout(errorTimer);errorTimer=setTimeout(()=>el.hidden=true,4000);
}
function render(view,content,keep=false){
 const top=main.scrollTop;page=view;
 const pet=['pet','edit'].includes(view),playing=['play','result'].includes(view);
 dialog.classList.toggle('arena',!pet);
 q('header').innerHTML=btn('back',view==='edit'||playing?'‹ 返回':'‹ 桌面','back')+
 `<strong>${pet?'宠物小屋':'电竞房'}</strong>`+(view==='play'?btn('pause',match.paused?'继续':'暂停'):btn(pet?'arena':'pet',pet?'电竞房 ↗':'宠物小屋 ↗'));
 main.innerHTML=content;main.scrollTop=keep?top:0;
}
function adoption(keep=false){
 const draft=q('input')?.value;
 dialog.classList.remove('arena');
 render('pet',room({kind,hat:0})+`<section><div class="eyebrow">FIRST MEETING</div><h1>接一只伙伴回家</h1>
 <p class="copy">挑一只喜欢的小家伙，今后它会陪你玩游戏。每个小屋可以领养一只，名字和装扮随时能换。</p>
 ${choices('kind',kinds,kind)}
 <label for="petname">给它起个名字</label><input id="petname" maxlength="12" autocomplete="off" placeholder="${names[kind]}" value="${html(draft||'')}">
 ${btn('adopt','领养'+kinds[kind],'cta')}</section>`,keep);
}
function meter(name,v,color){return `<div><div class="spread"><b>${name}</b><small>${v}</small></div><div class="track"><i style="width:${v}%;background:${color}"></i></div></div>`}
function home(joy=false){
 const p=data.pet;if(!p)return adoption();
 dialog.classList.remove('arena');
 const tip=p.food<30?'肚子咕咕叫，想吃点东西。':p.energy<25?'有点困了，让我睡一会儿吧。':p.mood<40?'今天可以陪我玩一会儿吗？':'轻点我的脑袋，或者陪我玩一会儿吧。';
 render('pet',room(p,joy)+`<section><div class="spread"><div class="name"><div class="eyebrow">LV. ${level(p)} · ${kinds[p.kind]}</div><h1>${html(p.name)}</h1></div>${btn('edit','装扮')}</div>
 <div class="meters">${meter('饱腹',p.food,'#ef9a64')+meter('心情',p.mood,'#ec89ac')+meter('体力',p.energy,'#54bca4')}</div>
 <div class="spread"><small>亲密度 · ${p.xp%100} / 100</small><small>零食 × ${data.snacks}</small></div>
 <div class="track"><i style="width:${p.xp%100}%"></i></div>
 <div class="note" role="status">${html(notice||tip)}</div>
 <div class="actions">${['feed','fun','rest','snack'].map((a,i)=>btn(a,icon(a)+['喂食','陪玩','休息','给零食'][i])).join('')}</div></section>
 <section><div class="spread"><h2>成长日记</h2><small>最近 20 条</small></div>${data.log.map(x=>`<div class="log"><small>${stamp(x.time)}</small>${html(x.text)}</div>`).join('')}</section>`,joy);
}
let hat=0;
function edit(keep=false){
 const p=data.pet;
 render('edit',room({...p,hat})+`<section><h2>衣橱</h2>
 <div class="tabs">${hats.map((t,i)=>btn('hat'+i,t+(level(p)<levels[i]?'·'+levels[i]+'级':''),'',`aria-pressed="${hat===i}" ${level(p)<levels[i]?'disabled':''}`)).join('')}</div>
 <p class="copy">每攒满 100 点亲密度升一级。陪玩、摸头和喂食都能让你们更亲近。</p>
 <label for="petname">名字</label><input id="petname" maxlength="12" value="${html(keep?q('input').value:p.name)}">
 ${btn('rename','保存装扮和名字','cta')}</section>`,keep);
}
const actions={
 feed:[30,3,0,8,'吃饱啦，舔了舔嘴角。'],fun:[-8,24,-18,15,'追着毛线球跑了一圈！'],
 rest:[-4,4,40,6,'打了个盹，伸了个大懒腰。'],pat:[0,9,0,4,'蹭了蹭你的手心。'],snack:[12,12,10,25,'抱着小饼干吃得好开心。']
};
async function care(a){
 let joy=false;
 await save(d=>{
  const p=d.pet;if(!p)return;
  if(a==='fun'&&(p.food<8||p.energy<18)){notice=p.food<8?'吃点饭再玩吧。':'体力不足，先休息一下吧。';return}
  if(a==='snack'&&!d.snacks){notice='零食吃完啦，去电竞房完成一局就能获得。';return}
  if(a==='feed'&&p.food===100||a==='rest'&&p.energy===100){notice=a==='feed'?'已经吃饱啦。':'睡醒啦，陪我玩吧！';return}
  const [f,m,e,x,t]=actions[a],old=level(p);
  if(a==='snack')d.snacks--;
  const add=(k,n)=>p[k]=Math.max(0,Math.min(100,p[k]+n));
  add('food',f);add('mood',m);add('energy',e);p.xp+=x;joy=true;
  notice=t+' 亲密度 +'+x;
  if(level(p)>old){notice+=' · 升到 '+level(p)+' 级！';if(levels.includes(level(p)))notice+=' 衣橱有新装扮。'}
  log(d,notice);
 });
 home(joy);
}
function arcadeArt(){
 return `<div class="art"><svg viewBox="0 0 400 156" role="img" aria-label="霓虹灯下的双屏电竞桌">
 <defs><linearGradient id="studio" x2="0" y2="1"><stop stop-color="#231844"/><stop offset="1" stop-color="#7653bf"/></linearGradient>
 <linearGradient id="monitor" x2="1" y2="1"><stop stop-color="#7056d7"/><stop offset="1" stop-color="#282059"/></linearGradient>
 <pattern id="keys" width="7" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="3" fill="#8affe2"/></pattern></defs>
 <rect width="400" height="156" fill="url(#studio)"/>
 <g fill="#372665" stroke="#51357c" stroke-width="2">${Array.from({length:16},(_,i)=>`<path d="M${i*28-32} 0v94l-18 18V0" />`).join('')}</g>
 <path d="M0 70h34l32-35h76l16-16h74l18 16h69l39 39h42" fill="none" stroke="#9763ff" stroke-width="9"/>
 <path d="M0 70h34l32-35h76l16-16h74l18 16h69l39 39h42" fill="none" stroke="#e7bbff" stroke-width="3"/>
 <path d="M0 117h400v39H0Z" fill="#15122c"/><path d="M0 117h400" stroke="#79eced" stroke-width="3"/>
 ${[0,1].map(i=>`<g transform="translate(${63+139*i},39)"><path d="M67 49v31m-19 0h38" stroke="#0b0e27" stroke-width="7"/>
 <rect width="133" height="70" rx="6" fill="url(#monitor)" stroke="#100c28" stroke-width="6"/>
 <path d="M4 57 34 30 57 49 84 21 130 60V66H4" fill="${i?'#5fe4cb':'#e180b6'}" opacity=".68"/>
 <path d="M4 65 49 43 69 57 100 36 130 57V67H4" fill="#201a47"/>
 <text x="66" y="43" fill="white" text-anchor="middle" font-family="monospace" font-size="23" font-weight="bold" font-style="italic" letter-spacing="3">${i?'PLAY':'VLT'}</text>
 <rect x="15" y="89" width="81" height="17" rx="3" fill="url(#keys)" stroke="#6353b1" stroke-width="2"/><rect x="107" y="89" width="12" height="17" rx="6" fill="#9d91ff"/></g>`).join('')}
 <rect x="348" y="60" width="39" height="74" rx="5" fill="#181532" stroke="#9485ef" stroke-width="2"/>
 <g stroke="#79f4e3" stroke-width="4" fill="#524b99"><circle cx="367" cy="81" r="11"/><circle cx="367" cy="112" r="11"/></g>
 <g transform="translate(41 102) scale(.47)">${petArt(data.pet||{kind:0,hat:0},true)}</g>
 </svg></div>`;
}
function lobby(keep=false){
 match=null;
 const games=data.history,record=data.best[mode+'-'+tier]||0;
 render('arena',arcadeArt()+`<div class="spread" style="margin-top:16px"><div><div class="eyebrow">VIOLET ARCADE</div><h1>双人对战席</h1></div><span class="pill accent">本档最佳 · ${record} 分</span></div>
 <div class="modes">${modes.map((t,i)=>btn('mode'+i,icon(i?'grid':'bolt')+t+`<small>${i?'看灯光，按顺序复现':'15 秒内点击亮星'}</small>`,'',`aria-pressed="${i===mode}"`)).join('')}</div>
 <section><div class="spread"><h2>选择难度</h2><small>对手目标 ${goal()} 分</small></div>${choices('tier',tiers,tier)}
 <p class="copy">${mode?`每轮从第一个亮起的格子开始复现，答对加 1 分，点错即结束。每轮多一格，最多 10 轮。`:`击中加 1 分，点错扣 1 分。支持点击或按键盘 1–9，得分超过对手即可获胜。`}</p>
 <label for="rival">陪练席</label><select id="rival"><option value="">小紫 · 电脑陪练</option>${friends.map((c,i)=>`<option value="${i}" ${opponent===String(i)?'selected':''}>${html(c)} · 好友模拟</option>`).join('')}</select>
 <p class="copy">本机模拟对局，好友不会收到消息。得分即可赢零食，胜利额外加一份。</p>
 ${btn('start','开始挑战','cta')}</section>
 <section><div class="spread"><h2>最近战绩</h2><small>零食 × ${data.snacks}</small></div>
 ${games.length?games.map(g=>`<div class="log"><small>${stamp(g.time)}</small><span class="nowrap">${modes[g.mode]} · ${tiers[g.tier]}<br><small>对阵 ${html(g.name)}</small></span><b class="${g.score>g.goal?'accent':''}">${g.score} : ${g.goal}</b></div>`).join(''):'<p class="copy">完成第一局后，比分会保存在这里。</p>'}</section>`,keep);
}
function goal(){return (mode?[2,4,7]:[8,16,26])[tier]}

function randomCell(previous){let n;do{n=Math.floor(Math.random()*9)}while(n===previous);return n}
function start(){
 match={score:0,goal:goal(),name:friends[opponent]||'小紫',seq:[],turn:0,phase:'ready',elapsed:0,paused:false,cell:-1};
 render('play',`<section class="center"><div class="eyebrow">${tiers[tier]} · ${modes[mode]}</div><div class="spread" style="margin:12px 0">
 <div style="width:32%"><small>我</small><div class="big accent" id="score">0</div></div><span class="mut">VS</span>
 <div style="width:32%"><div class="nowrap mut">${html(match.name)}</div><div class="big" id="rivalScore">${mode?match.goal:0}</div></div></div>
 <div class="track"><i id="progress" style="width:${mode?0:100}%"></i></div><h2 id="hint" style="margin-top:12px;outline:none" aria-live="${mode?'polite':'off'}">准备</h2></section>
 <div class="board">${Array.from({length:9},(_,i)=>btn('cell'+i,i+1,'',`aria-label="格子 ${i+1}"`)).join('')}</div>
 <div class="center"><p>${mode?'记住闪烁顺序，提示轮到你时再点击。':'点击亮星，或按对应的数字键。错点扣 1 分。'}</p>
 ${btn('leave','退出本局','', 'style="margin-top:14px"')}</div>`);
 match.cells=Array.from(root.querySelectorAll('.board button'));
 q('#hint').tabIndex=-1;
 q('#hint').focus({preventScroll:true});
 match.last=performance.now();frame();
}
function light(i,wrong=false){
 const g=match;
 if(g.cell>=0){const el=g.cells[g.cell];el.className='';el.textContent=g.cell+1}
 g.cell=i;
 if(i>=0){const el=g.cells[i];el.className=wrong?'wrong':'lit';el.innerHTML=wrong?'×':mode?i+1:icon('star')+'<span style="position:absolute;bottom:4px;right:9px;font-size:13px">'+(i+1)+'</span>'}
}
function hint(s){if(q('#hint').textContent!==s)q('#hint').textContent=s}
function next(){
 const g=match;g.phase='show';g.elapsed=0;g.turn=0;
 while(g.seq.length<g.score+2)g.seq.push(randomCell(g.seq.at(-1)));
 light(-1);hint('第 '+(g.score+1)+' 轮 · 记住顺序');
}
function update(now){
 const g=match;g.elapsed+=now-g.last;g.last=now;
 if(g.phase==='ready'){
  hint('准备 · '+Math.max(1,Math.ceil((1800-g.elapsed)/600)));
  if(g.elapsed>=1800){
   if(mode)next();
   else{g.phase='hit';g.elapsed=0;light(randomCell(-1));hint('剩余 15.0 秒')}
  }
 }else if(g.phase==='hit'){
  const left=15000-g.elapsed;
  if(left<=0){finish('时间到');return}
  const rivalScore=Math.min(g.goal,Math.floor(g.elapsed*(g.goal+.6)/15000));
  if(g.live!==rivalScore){g.live=rivalScore;q('#rivalScore').textContent=rivalScore}
  hint('剩余 '+(left/1000).toFixed(1)+' 秒');q('#progress').style.width=left/150+'%';
  if(g.bad&&now>=g.badUntil){g.bad.classList.remove('wrong');g.bad=null}
 }else if(g.phase==='show'){
  const step=[850,620,430][tier],t=g.elapsed-500,index=Math.floor(t/step);
  if(index>=g.seq.length){g.phase='repeat';light(-1);hint('轮到你 · 0 / '+g.seq.length)}
  else{const cell=index>=0&&t%step<step*.68?g.seq[index]:-1;if(cell!==g.cell)light(cell)}
 }else if(g.phase==='repeat'&&now>=g.clear)light(-1);
 else if(g.phase==='between'&&g.elapsed>660)next();
 else if(g.phase==='miss'&&g.elapsed>650)finish('顺序有误');
}
function frame(){
 if(page!=='play'||match.paused||match.done)return;
 update(performance.now());
 if(!match.done)match.frame=requestAnimationFrame(frame);
}
function hit(i){
 const g=match;
 if(page!=='play'||g.done||g.paused)return;
 const now=performance.now();update(now);if(g.done)return;
 if(g.phase==='hit'){
  if(g.bad){g.bad.classList.remove('wrong');g.bad=null}
  if(i===g.cell){g.score++;light(randomCell(i))}
  else{g.score=Math.max(0,g.score-1);g.bad=g.cells[i];g.bad.classList.add('wrong');g.badUntil=now+230}
 }else if(g.phase==='repeat'){
  if(g.seq[g.turn]!==i){light(i,true);g.phase='miss';g.elapsed=0;hint('正确格子是 '+(g.seq[g.turn]+1));return}
  g.turn++;light(i);g.clear=now+180;hint('轮到你 · '+g.turn+' / '+g.seq.length);
  if(g.turn===g.seq.length){
   g.score++;q('#progress').style.width=g.score*10+'%';
   if(g.score===10){finish('十轮全通');return}
   g.phase='between';g.elapsed=0;hint('正确！下一轮加一格');
  }
 }else return;
 q('#score').textContent=g.score;
}
function pause(leave=false){
 const g=match;if(!g||g.done||page!=='play')return;
 if(leave||!g.paused){
  g.paused=true;cancelAnimationFrame(g.frame);
  q('.board').style.visibility='hidden';hint(leave?'确定放弃本局？本局将不计入战绩。':'已暂停');
  q('[data-do="pause"]').textContent='继续';
  const b=q('[data-do="leave"]');b.dataset.do='abandon';b.textContent='放弃并返回';
 }else{
  g.paused=false;g.last=performance.now();q('.board').style.visibility='';
  q('[data-do="pause"]').textContent='暂停';
  const b=q('[data-do="abandon"]');b.dataset.do='leave';b.textContent='退出本局';
  if(g.phase==='show'||g.phase==='repeat')next();
  if(g.phase==='miss')hint('顺序有误');
  frame();
 }
}
async function finish(reason){
 const g=match;if(g.done)return;g.done=true;cancelAnimationFrame(g.frame);
 const win=g.score>g.goal,bonus=g.score?(win?2:1):0,record=mode+'-'+tier;
 let best=false,saved=true;
 busy=true;
 try{
  await save(d=>{
   best=g.score>(d.best[record]||0);if(best)d.best[record]=g.score;
   d.history.unshift({time:Date.now(),mode,tier,name:g.name,score:g.score,goal:g.goal});
   d.history.length=Math.min(10,d.history.length);d.snacks+=bonus;
   if(d.pet&&bonus)log(d,modes[mode]+'带回了 '+bonus+' 份零食。');
  });
 }catch{saved=false}finally{busy=false}
 render('result',arcadeArt()+`<section class="center"><div class="eyebrow">${reason} · ${modes[mode]}</div>
 <h1 style="margin:16px 0">${win?'挑战胜利':g.score===g.goal?'势均力敌':'再接再厉'}</h1><div class="big accent">${g.score} : ${g.goal}</div>
 <p class="copy">我 vs ${html(g.name)} · ${tiers[tier]}</p>
 <div class="note">${!saved?'本局未能保存，请检查浏览器存储空间。':(best?'刷新个人纪录！ ':'')+(bonus?'宠物零食 +'+bonus:'得分后可获得宠物零食')}</div>
 ${btn('start','再来一局','cta')}<div class="tabs">${btn('arena','回大厅')+btn('pet','去宠物小屋')}</div></section>`);
}
function back(){
 if(page==='play')return pause(true);
 if(page==='edit')return home();
 if(page==='result')return lobby();
 dialog.close();host.classList.remove('open');page='';match=null;main.innerHTML='';
}
async function action(a){
 if(!a)return;
 if(a.startsWith('cell'))return hit(+a.slice(4));
 if(busy)return;
 busy=true;
 try{
  if(a==='back')return back();
  if(a==='pause'||a==='leave')return pause(a==='leave');
  if(a==='abandon'||a==='arena')return lobby();
  if(a==='pet'){notice='';return home()}
  if(a==='start')return start();
  if(a.startsWith('tier')){tier=+a.at(-1);return lobby(true)}
  if(a.startsWith('mode')){mode=+a.at(-1);return lobby(true)}
  if(a.startsWith('kind')){kind=+a.at(-1);return adoption(true)}
  if(a==='edit'){hat=data.pet.hat;return edit()}
  if(a.startsWith('hat')){hat=+a.at(-1);return edit(true)}
  if(a==='adopt'||a==='rename'){
   const name=q('input').value.trim().slice(0,12)||(a==='adopt'?names[kind]:data.pet.name);
   await save(d=>{
    if(a==='adopt'&&!d.pet){
     d.pet={name,kind,hat:0,xp:0,born:Date.now(),last:Date.now(),food:64,mood:72,energy:80};
     log(d,name+' 来到了小屋。');
    }else if(a==='rename'&&d.pet){
     d.pet.name=name;if(level(d.pet)>=levels[hat])d.pet.hat=hat;
     log(d,name+' 换好了新造型。');
    }
   });
   notice=a==='adopt'?'初次见面！点一下我的脑袋试试。':'保存好了！';return home();
  }
  if(Object.hasOwn(actions,a))await care(a);
 }catch(e){console.error(e);error('保存失败，请检查浏览器存储空间后重试。')}finally{busy=false}
}
async function open(view){
 if(dialog.open||busy)return;
 busy=true;
 try{
  drawer(false);
  data=(await dbGet('apiSettings',key))?.v||base();age(data);notice='';
  friends=(await loadCfgs()).map(c=>String(cfgName(c)));opponent='';
  dialog.classList.toggle('dark',document.body.classList.contains('theme-infernal'));
  if(view==='pet')home();else lobby();
  dialog.showModal();host.classList.add('open');
 }catch(e){console.error(e);toast('小屋数据未就绪，请稍后再试')}finally{busy=false}
}
document.querySelectorAll('[data-life]').forEach(el=>{
 el.addEventListener('click',()=>open(el.dataset.life));
 if(el.tagName!=='BUTTON')el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}});
});
root.addEventListener('click',e=>action(e.target.closest('[data-do]')?.dataset.do));
root.addEventListener('change',e=>{if(e.target.id==='rival')opponent=e.target.value});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)back()});
root.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.repeat)return;
 if(e.key==='Enter'&&e.target.tagName==='INPUT')action(page==='edit'?'rename':'adopt');
});
window.addEventListener('keydown',e=>{
 if(page!=='play'||!dialog.open||e.ctrlKey||e.altKey||e.metaKey||!/^([1-9])$/.test(e.key))return;
 e.preventDefault();e.stopPropagation();if(!e.repeat)hit(+e.key-1);
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='play'&&!match.paused)pause()});
})();
