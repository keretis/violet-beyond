// Violet Life · local companions and arcade. Uses the existing IndexedDB backup store.
(() => {
'use strict';
const host=document.getElementById('violet-life');
const root=host.attachShadow({mode:'open'});

root.innerHTML=`<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
dialog{
 --tint:color-mix(in srgb,var(--acc) 10%,transparent);
 --tint-edge:color-mix(in srgb,var(--acc) 52%,transparent);
 --ink:color-mix(in srgb,var(--tx) 42%,var(--acc));
 --shine:#ffffffc9;--shade:#5c308730;--floor:#54407c;
 --bevel:inset 0 1px 0 var(--shine),0 5px 13px var(--shade);
 --glint:drop-shadow(0 1px 0 var(--shine)) drop-shadow(0 1.6px 2px var(--shade));
 --lilac:#ae93d3;--pink:#e9bedc;--blue:#a7bbe8;--gem:#7854ac;
 position:fixed;inset:0;margin:0;padding:0;border:0;max-width:none;max-height:none;
 width:100%;height:100%;overflow:hidden;isolation:isolate;background:#e3d6f3;color:var(--tx);
 font:inherit;font-size:.86rem;line-height:1.5;outline:none;color-scheme:light;
}
dialog.dark{
 --ink:color-mix(in srgb,var(--tx) 62%,var(--acc));--tint:color-mix(in srgb,var(--acc) 17%,transparent);
 --shine:#f1e6ff38;--shade:#08021159;--floor:#120924;--gem:#926ccb;
 --haze:#b59af5;--lilac:#aa8adb;--pink:#e0a7da;--blue:#96abe5;--veil:rgba(76,48,104,.28);
 background:#1f122c;color-scheme:dark
}
dialog::backdrop{background:transparent}
.shell{position:relative;height:100%;display:flex;flex-direction:column}
header,.spread,.row,.tools,.log,.headbtn,.modes button,.tabbar,.scorebar{display:flex;align-items:center}
header,.spread,.scorebar{justify-content:space-between}
header,section,.modes button,.board button,.pause-card,.message{
 border:1px solid var(--panel-line);border-radius:22px;background:var(--panel);
 -webkit-backdrop-filter:blur(22px) saturate(1.35);backdrop-filter:blur(22px) saturate(1.35)
}
header{
 z-index:2;position:relative;flex:none;gap:8px;margin:calc(8px + var(--sat,0px)) 10px 0;
 height:calc(50px * var(--szTop,1));padding:0 6px;border-radius:17px;
 background:var(--glass);border-color:var(--glass-line);color:var(--tx2)
}
header strong{
 font:300 calc(.82rem * var(--szTop,1))/1.2 var(--disp);letter-spacing:.18em;
 padding-left:.18em;text-align:center;text-transform:uppercase;white-space:nowrap
}
button,input,select{font:inherit;color:inherit;min-width:0;margin:0;padding:0;outline:none}
button,select{cursor:pointer;touch-action:manipulation;-webkit-appearance:none;appearance:none}
button{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:none;
 color:var(--tx2);border:0;background:none;transition:transform .18s,color .18s,border-color .18s,background-color .18s}
button:disabled{cursor:default;opacity:.54}
button:not(:disabled):active{transform:translateY(1px) scale(.96)}
:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.ico{width:20px;height:20px;flex:none;vertical-align:middle;stroke:currentColor;stroke-width:1.55;fill:none;stroke-linecap:round;stroke-linejoin:round}
.headbtn{height:100%;width:48px;font-size:.8rem}
.headbtn svg{width:calc(20px * var(--szTop,1));height:calc(20px * var(--szTop,1))}
main{position:relative;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line) transparent;padding:0 10px calc(20px + var(--sab,0px))}
.page{width:min(100%,510px);margin:0 auto;container-type:inline-size}
section{margin-top:10px;padding:16px;border-color:var(--glass-line)}
h1,h2,h3,p{margin:0;overflow-wrap:anywhere}h1{font-size:1.2rem;font-weight:600;letter-spacing:.05em}
h2{font-weight:550;font-size:.85rem;letter-spacing:.045em}
p,small,.mut,.copy{font-size:.75rem;color:var(--tx2);font-weight:400}
small{font-size:.7rem;letter-spacing:.025em}p,.copy{line-height:1.7}
.spread,.row{gap:8px}.row{justify-content:center}.spread>*{min-width:0}
.center{text-align:center}.accent{color:var(--ink)}
.nowrap{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.en,.cap,.meta,.counter,.log time{font-family:var(--disp);font-variant-numeric:tabular-nums}
.note{font-size:.78rem;line-height:1.65;letter-spacing:.02em;text-align:center;overflow-wrap:anywhere;color:var(--tx2);margin:11px 4px 1px}
.btn,.tabs button,.field,.selectbox{
 border:1px solid var(--line);border-radius:13px;background:var(--soft);color:var(--tx2);
 font-size:.8rem;letter-spacing:.05em
}
.btn{padding:10px 18px;border-radius:999px;min-height:40px;
 background:linear-gradient(165deg,var(--glass),var(--soft));box-shadow:inset 0 1px var(--shine)}
.btn svg{width:16px;height:16px}
.cta{min-height:45px;width:100%;font-size:.87rem;font-weight:500;letter-spacing:.12em;
 background:linear-gradient(170deg,var(--glass),var(--tint)),var(--soft);color:var(--ink);border-color:var(--tint-edge);margin-top:16px;box-shadow:inset 0 1px var(--shine),0 5px 16px var(--tint)}
.cta svg{width:18px;height:18px;filter:var(--glint)}
.tabs{display:flex;gap:7px;align-items:stretch}
.tabs button{flex:1;min-height:39px;padding:7px 2px;white-space:nowrap;font-size:.78rem;border-radius:11px;background:color-mix(in srgb,var(--soft) 50%,transparent)}
.tabs button[aria-pressed=true],.modes button[aria-pressed=true]{background:linear-gradient(157deg,var(--glass),var(--tint)),var(--tint);color:var(--ink);border-color:var(--tint-edge);box-shadow:inset 0 1px var(--shine),0 4px 14px var(--tint)}
.tabs button[aria-pressed=true]{font-weight:550}
.tabs.hats button{flex-direction:column;gap:3px;line-height:1.45;padding:9px 0;justify-content:flex-start}
.hats small{font-size:.6rem;letter-spacing:0}
.hats svg{height:21px;width:21px;filter:var(--glint)}
.field,.selectbox{position:relative;display:flex;align-items:center;gap:9px;padding:0 12px;min-height:44px}
.field{margin-top:15px}.field svg,.selectbox svg{width:16px;height:16px;pointer-events:none;color:var(--tx2)}
.field span{font-size:.77rem;padding-right:12px;border-right:1px solid var(--line);white-space:nowrap}
.field:focus-within,.selectbox:focus-within{border-color:var(--tint-edge)}
.field input,.selectbox select{display:block;background:none;color:var(--tx);border:0;min-height:43px;width:100%;outline:0}
input::placeholder{color:var(--tx2);opacity:.7}
select option{color:CanvasText;background:Canvas}
.selectbox{padding:0;flex:1;min-width:0}
.selectbox select{font-size:.78rem;padding:0 30px 0 12px;text-overflow:ellipsis}
.selectbox svg{position:absolute;right:9px}
.tools{justify-content:space-around;gap:6px;margin:14px 0 0;border-top:1px solid var(--line);padding-top:13px}
.tools button{flex-direction:column;font-size:.74rem;letter-spacing:.06em;gap:5px;flex:1}
.tools .medal{border-radius:50%;background:linear-gradient(145deg,var(--glass),var(--soft));border:1px solid var(--glass-line);width:43px;height:43px;display:grid;place-items:center;box-shadow:var(--bevel);position:relative}
.medal svg{width:21px;height:21px;filter:var(--glint)}
.medal em{position:absolute;top:-4px;right:-7px;padding:0 4px;border-radius:12px;font:500 .62rem/16px var(--sys);color:var(--ink);background:var(--sheet);border:1px solid var(--panel-line);min-width:18px}
.meters{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.meters b{font-size:.78rem;font-weight:500;white-space:nowrap}.meters svg{width:14px;height:14px;margin:-2px 5px 0 0;color:var(--tx2)}
.meters .spread{gap:3px}
.meters small{font-family:var(--sys);font-size:.76rem;font-variant-numeric:tabular-nums}
.track{height:5px;border-radius:99px;overflow:hidden;margin:7px 0 0;background:var(--line);box-shadow:0 1px var(--shine)}
.track i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,color-mix(in srgb,var(--bar,var(--acc)) 58%,var(--panel-line)),var(--bar,var(--acc)))}
.bond{display:flex;gap:10px;align-items:center;margin:15px 0 0;color:var(--tx2)}
.bond svg,.cap svg{width:15px;height:15px;vertical-align:-3px;margin-right:5px}
.bond .track{flex:1;margin:0;height:4px}
.book{margin:0;padding:4px 15px}
.log{font-size:.78rem;gap:13px;padding:12px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere;line-height:1.6}
.log:last-child{border:0}.log time{font-size:.66rem;color:var(--tx2);flex:none;letter-spacing:.04em;min-width:67px}
.log time::before{content:'';display:inline-block;border-radius:100%;height:5px;width:5px;background:var(--tint-edge);margin:0 8px 1px 0}
.log b{font:500 1.15rem var(--serif);margin-left:auto;flex:none;font-variant-numeric:lining-nums}
.empty{text-align:center;padding:15px 0;color:var(--tx2);font-size:.74rem}
.empty svg{display:block;margin:2px auto 8px;width:24px;height:24px;opacity:.76}
.modes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}
.modes button{position:relative;justify-content:flex-start;text-align:left;gap:10px;padding:15px 12px;border-radius:19px;border-color:var(--glass-line)}
.modes .medal{width:35px;height:35px;display:grid;place-items:center;flex:none;color:var(--ink);background:var(--soft);border:1px solid var(--glass-line);border-radius:50%}
.modes b{display:block;font-size:.84rem;letter-spacing:.05em;font-weight:550}
.modes small{display:block;margin-top:3px;font-size:.66rem;letter-spacing:.01em}
.modes .check{position:absolute;right:10px;top:9px;width:9px;height:9px;border-radius:50%;border:1px solid var(--line)}
.modes [aria-pressed=true] .check{background:var(--acc);box-shadow:0 0 6px var(--tint-edge);border-color:var(--panel-line)}
.rival{display:flex;align-items:center;gap:16px;margin-top:12px}
.rival label{font-size:.8rem;font-weight:500;flex:none}
.scorebar{gap:6px;margin:10px auto;position:relative}
.scorebar>div{width:40%;min-width:0}
.scorebar span{font:italic 1.3rem var(--serif);color:var(--tx2)}
.big{font:600 2.45rem/1.17 var(--serif);font-variant-numeric:lining-nums tabular-nums;text-shadow:0 -1px var(--shine),0 2px 4px var(--shade)}
.scorecard{margin:15px auto 0;max-width:410px;padding:14px 20px}
#hint{font:500 .91rem/1.5 var(--sys);color:var(--ink);margin:13px 0 0;outline:0;font-variant-numeric:tabular-nums}
#progress{background:linear-gradient(90deg,var(--lilac),var(--ink))}
.field-grid{position:relative;width:min(96%,calc(46dvh * var(--ibZoomInv,1)),396px);margin:18px auto}
.board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(7px,2.5cqw,12px);touch-action:none;user-select:none}
.board button{position:relative;aspect-ratio:1;font:500 clamp(1.15rem,6cqw,1.6rem) var(--disp);color:var(--tx2);background:var(--glass);border-color:var(--glass-line);box-shadow:var(--bevel);border-radius:21%;transition:transform .12s}
.board button.lit{background:radial-gradient(ellipse at 42% 21%,color-mix(in srgb,var(--acc) 50%,#fff),var(--acc) 75%);color:white;box-shadow:0 3px 22px var(--tint-edge),inset 0 2px 2px var(--shine);border-color:var(--shine)}
.dark .board button.lit{background:radial-gradient(ellipse at 50% 15%,#fff,color-mix(in srgb,var(--acc) 72%,#fff));color:#29133f}
.board button.wrong{background:var(--danger);color:#fff}
.board .lit svg{width:45%;height:45%;fill:currentColor;stroke-width:1}
.board .lit span{position:absolute;bottom:7px;right:12px;font-size:.78rem}
.pause-card{position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;padding:8px 12px;text-align:center}
[hidden]{display:none!important}
.pause-card .btn,.play .btn{min-height:37px;font-size:.74rem;padding:8px 18px}
.play .end{margin-top:12px}
.pause-card .btn{min-width:132px}
.play .rules{color:var(--tx);font-size:.75rem;letter-spacing:.02em}
.result .big{font-size:3.1rem;margin:13px auto 7px}
.result .tabs{margin-top:10px}.result .tabs button{border-radius:99px}
.result .scorecard{margin-top:0;padding:22px}
.message{position:absolute;inset:auto 18px 24px;max-width:460px;margin:auto;text-align:center;padding:12px;background:var(--sheet);color:var(--tx);box-shadow:var(--glass-shadow)}
@media(hover:hover){button:not(:disabled):not(.lit):hover{color:var(--ink)}.tools button:hover .medal,.btn:hover,.tabs button:not(:disabled):hover{border-color:var(--tint-edge)}.board button:not(.lit):not(.wrong):hover{background:var(--soft)}}
@media(max-height:730px){
 .scorecard{margin-top:10px;padding:10px 14px}.scorebar{margin:5px auto}
 .big{font-size:1.95rem}#hint{margin-top:8px}
 .field-grid{margin:12px auto;width:min(93%,calc(43dvh * var(--ibZoomInv,1)))}
 .tools{margin-top:11px;padding-top:11px}
}
@container (max-width:350px){
 .meters{gap:10px}.meters svg{display:none}
 .modes button{padding:11px 7px;gap:5px}.modes .medal{width:28px;height:28px}
 .modes .medal svg{width:17px;height:17px}.modes b{font-size:.78rem}.modes small{font-size:.62rem}
 .modes .check{top:6px;right:6px}
 .tabs{gap:5px}.tabs button{font-size:.74rem}
 section{padding:12px}.tools button{font-size:.7rem}
}
@keyframes enter{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}
@keyframes blink{0%,91%,98%,100%{transform:scaleY(1)}94%{transform:scaleY(.06)}}
@keyframes boop{33%{transform:translateY(-8px) rotate(-3deg)}68%{transform:rotate(2deg)}}
@media(prefers-reduced-motion:no-preference){
 dialog:not(.quiet)[open] .shell{animation:enter .34s cubic-bezier(.32,.72,.28,1)}
 dialog:not(.quiet) .eyes{transform-box:fill-box;transform-origin:center;animation:blink 5s infinite}
 dialog:not(.quiet) .boop{animation:boop .55s ease;transform-origin:center;transform-box:fill-box}
}
.quiet *{transition:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}

/* Sanctuary — same serif scene labels, soft circular controls and room lighting in both views. */
dialog{--serif:'Cormorant Garamond',Georgia,'Noto Serif SC','Songti SC',serif;--song:'Noto Serif SC','Songti SC',SimSun,serif;
 --lab:#4e2680;--lglow:#fffffff2;--tx:#381166;--tx2:#694294;--tx3:#876ba6;--acc:#6d30c1;
 --glass:rgba(255,255,255,.42);--glass-line:#ffffffbf;--panel:rgba(251,248,255,.56);--panel-line:var(--glass-line);
 --soft:#ffffff52;--line:#9275b637;--paper:#e8dff5;--mist:#dcd6ee;--chip:#fffa;--accent:var(--ink);
 --pad:clamp(270px,37%,325px);--side:0px;--foot:calc(12px + var(--sab,0px));--top:calc(8px + var(--sat,0px));
 --lift:0 0 7px var(--lglow),0 0 2px var(--lglow);
 background:var(--paper);font-family:'Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif;
}
dialog.dark{
 --lab:#edddff;--lglow:#1a0c33;--tx:#f0e7ff;--tx2:#e2d3f5;--tx3:#cdbbe4;--acc:#bd97ed;--glass:rgba(57,33,83,.46);
 --glass-line:rgba(219,194,255,.29);--panel:rgba(37,27,65,.64);--panel-line:var(--glass-line);--line:#c4adf341;--soft:#b598de1c;--paper:#1b0f29;--mist:#29203f;--chip:#583f7d99;
 --lift:0 1px 2px #160a2ec7,0 0 9px #291746eb;
}
dialog[open]{display:block}
.shell{overflow:hidden;background:linear-gradient(var(--paper),var(--mist))}
header{background:var(--glass);box-shadow:0 10px 36px var(--shade);height:calc(50px * var(--szTop,1));margin-top:var(--top)}
header strong{font-family:var(--disp);font-size:calc(.9rem * var(--szTop,1));letter-spacing:.08em;text-transform:none;font-weight:400}
.headbtn{color:var(--tx2)}
#vista{position:absolute!important;display:block!important;pointer-events:none;contain:strict;left:0;right:0;top:0;height:calc(100% - var(--pad) - var(--foot) + 88px);mask-image:linear-gradient(#000 calc(100% - 75px),transparent);transition:opacity .42s;opacity:0}
#vista.ready{opacity:1}
#vista.fallback{background:var(--bgimg) center/cover no-repeat;opacity:1}
.haze{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,transparent 43%,var(--mist) 95%);opacity:.13}
.scene{position:absolute;inset:calc(var(--top) + 50px * var(--szTop,1)) var(--side) calc(var(--pad) + var(--foot)) 0;pointer-events:none}
.scene button{pointer-events:auto}
.sign{position:absolute;right:6%;top:12%;text-align:right;max-width:88%;color:var(--lab);text-shadow:var(--lift);font-family:var(--song)}
.sign em{display:block;font:italic 500 clamp(23px,3.7vh,38px)/1.07 var(--serif);letter-spacing:.025em}
.sign b{display:block;font-size:.86rem;letter-spacing:.22em;font-weight:500;margin-top:6px;overflow-wrap:anywhere}
.sign small{display:block;color:inherit;font-size:.72rem;letter-spacing:.08em;line-height:1.6;margin-top:4px}
.pet-object{position:absolute;bottom:1%;left:50%;transform:translateX(-50%);width:min(53%,26vh,235px);aspect-ratio:250/214;max-height:54%;display:flex;justify-content:center;align-items:end}
.pet-object>svg,.touch svg{display:block;width:100%;height:100%;overflow:visible}
.pet-object svg{filter:drop-shadow(1px 7px 9px #51346c21)}
.dark .pet-object svg{filter:brightness(.81) saturate(.78) drop-shadow(0 0 10px #c097e433) drop-shadow(2px 10px 12px #17103073)}
.pet-object .touch{position:static;display:block;width:100%;height:100%;background:none;border-radius:50%;cursor:pointer}
.pet-object button:active{transform:translateY(2px)}
.tag{position:absolute;left:6%;top:44%;display:flex;gap:9px;color:var(--lab);text-shadow:var(--lift);padding:8px 0;min-height:44px;line-height:1.15;text-align:left}
.tag .dot{background:radial-gradient(circle at 35% 28%,#ffffffdf,#ffffff66 56%,#ffffff2b);box-shadow:0 0 0 .8px #fff,0 0 0 2px #ffffff40,0 0 12px #c1a2df70;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;outline:1px dashed #ffffffbf;outline-offset:3px}
.dark .tag .dot{background:radial-gradient(circle at 35% 28%,#d8bdf65c,#6c479752 56%,#3f245d75);box-shadow:0 0 0 .8px #dec6fba8,0 0 0 2px #c096ef1f,0 0 12px #ba8def42;outline-color:#d6b7f973}
.tag svg{width:14px;height:14px}
.tag em,.chapter em{display:block;font:italic 500 1.15rem/1.02 var(--serif)}
.tag small{display:block;font:400 .68rem/1.15 var(--song);letter-spacing:.24em;color:inherit;padding-left:8px;margin-top:4px}
.tag.switch{top:auto;bottom:10%;left:auto;right:5%}
main{position:absolute;inset:auto 12px var(--foot);height:var(--pad);padding:0;overflow:visible}
.page{margin:0 auto;width:100%;max-width:570px;max-height:100%;height:100%;display:flex;flex-direction:column;gap:9px}
section.pane,.switchbar,.pause-card{box-shadow:0 8px 28px var(--shade),inset 0 1px var(--shine)}
section.pane{padding:16px 18px;margin:0;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent;overscroll-behavior:contain;min-height:0;flex:1;border-radius:23px;display:flex;flex-direction:column}
section.pane>.inside{width:100%;margin:auto 0}
section.pane p{color:var(--tx2)}
.chapter{display:flex;align-items:baseline;gap:9px;line-height:1.2;font-weight:400}
.chapter em{font-size:1.4rem;letter-spacing:.015em}
.chapter span{font-family:var(--song);letter-spacing:.16em;font-size:.77rem}
.titleline{margin-bottom:14px}
.titleline small{white-space:nowrap;letter-spacing:.03em;color:var(--tx2);font-size:.71rem}
.titleline small svg{width:15px;height:15px;margin:-2px 5px 0 0;vertical-align:middle}
.page .cta{border-radius:99px;background:linear-gradient(155deg,var(--soft),var(--tint)),var(--soft);min-height:41px;margin-top:13px;font-size:.85rem}
.page .cta svg{filter:none}
.page .field{margin-top:12px}
.pane .copy{font-size:.73rem;margin:9px 0 0;text-align:center}
.page .tools{margin-top:12px;padding:12px 0 0}
.page .medal{box-shadow:inset 0 1px var(--shine),0 3px 9px var(--tint)}
.page .meters{gap:14px}
.page .note{margin:12px auto 0;font-size:.77rem;letter-spacing:.02em}
.pane .tabs button{font-size:.78rem;letter-spacing:.06em;font-weight:400}
.pane .tabs.hats button{padding:7px 1px}
.pane .tabs.hats small{font-size:.64rem}
.pane .tabs button:not([aria-pressed=true]){background:transparent}
.pane .tabs button[aria-pressed=true]{border-color:var(--tint-edge)}
.modes{margin:0;gap:8px}
.modes button{box-shadow:none;background:var(--soft);border-radius:14px;padding:10px;min-height:54px;gap:9px;-webkit-backdrop-filter:none;backdrop-filter:none}
.modes button[aria-pressed=true]{box-shadow:inset 0 1px var(--shine);border-color:var(--tint-edge)}
.modes .medal{height:30px;width:30px}
.modes b{font-weight:500;font-size:.8rem}.modes small{font-size:.68rem}
.modes .medal svg{width:17px;height:17px}
.tier,.rival{display:flex;align-items:center;gap:8px;font-size:.77rem;margin:11px 0 0}
.tier .tabs{flex:1;gap:5px}.tier .tabs button{min-height:34px;font-size:.76rem;padding:5px 1px}
.rival .selectbox{min-height:36px}.rival select{min-height:35px}
.tier>label,.rival>label{width:46px;letter-spacing:.1em;flex:none}
.pane .help{margin-top:8px;font-size:.7rem;text-align:center}
.pane .switchbar{display:flex;align-items:center;gap:12px}
.page>.book{margin-top:0;flex:none;max-height:34%;border-radius:20px;display:none;padding:13px 18px;box-shadow:none}
.book .titleline{margin:1px 0 4px}
.book .log{font-size:.77rem}
.drawer.pane{background:var(--panel)}
.drawer .titleline{padding-bottom:10px;margin-bottom:0;border-bottom:1px solid var(--line)}
.drawer .log{padding-block:11px}
.drawer .empty{display:flex;align-items:center;flex-direction:column;justify-content:center;flex:1;min-height:100px}
.drawer .empty svg{width:30px;height:30px}
.page .smallbtn{display:flex;align-items:center;gap:4px;border:1px solid var(--line);background:var(--soft);font-size:.74rem;border-radius:99px;padding:6px 11px;white-space:nowrap}
.page .smallbtn svg{width:14px;height:14px}
@media(min-width:800px), (min-width:600px) and (orientation:landscape){
 dialog{--side:clamp(330px,33vw,460px);--pad:0px}
 #vista{height:100%;mask-image:none;transform:translateX(calc(-.5 * var(--side))) scale(1.42);transform-origin:center 55%}
 .scene{bottom:var(--foot)}
 .pet-object{width:min(46%,31vh,320px);bottom:4%}
 .sign{right:7%;top:11%}
 .tag{left:8%;top:48%}.tag.switch{bottom:12%;right:8%}
 .tag em{font-size:1.32rem}.tag small{font-size:.76rem}.tag .dot{width:27px;height:27px}
 main{width:calc(var(--side) - 12px);left:auto;right:clamp(15px,2.6vw,42px);top:calc(var(--top) + 50px * var(--szTop,1) + 20px);bottom:calc(var(--foot) + 12px);height:auto;display:flex;align-items:center}
 .page{height:auto;gap:16px;flex:none;max-height:100%}
 section.pane{padding:24px 22px;flex:0 1 auto}
 .page>.book{display:block;flex:0 1 auto;max-height:min(240px,30vh);padding:18px 22px}
 .drawer.pane{min-height:min(50vh,340px)}
 .page .titleline{margin-bottom:18px}
 .page .field,.page .cta,.tier,.rival,.page .tools{margin-top:17px}
 .page .help{margin-top:14px}
 .page .tools{padding-top:18px}
 .modes button{padding-block:13px}
 .scene .tag[data-do=journal]{display:none}
 .haze{background:linear-gradient(90deg,transparent 55%,var(--mist));opacity:.32}
}
@media(min-width:800px) and (max-height:670px),(orientation:landscape) and (max-width:799px){
 main{top:calc(var(--top) + 50px * var(--szTop,1) + 9px);bottom:var(--foot)}
 .page>.book{display:none}
 .scene .tag[data-do=journal]{display:flex}
 section.pane{padding:13px}
 .page .titleline,.page .tools,.page .cta,.tier,.rival{margin-top:9px}
 .titleline{margin-bottom:10px}.page .titleline{margin-top:0}
}
@media(min-width:800px) and (max-width:960px),(min-width:600px) and (orientation:landscape) and (max-width:799px){
 #vista{transform:translateX(calc(-.46 * var(--side))) scale(1.6)}
}
@media(min-width:600px) and (max-width:799px) and (orientation:portrait){
 dialog{--pad:clamp(315px,35%,385px)}.scene{inset-inline:8%}.page{width:85%}
}
@media(max-width:369px),(max-height:705px){
 section.pane{padding:12px}
 .pane .titleline{margin-bottom:10px}
 .tools .medal{height:35px;width:35px}
 .tools .medal svg{height:18px;width:18px}
 .page .tools{padding-top:9px;margin-top:9px}
 .page .note{font-size:.71rem;margin-top:9px}
 .page .meters{gap:9px}.meters svg{display:none}
 .modes button{padding:8px 6px;gap:6px;min-height:48px}
 .modes .medal{width:24px;height:24px}
 .modes .medal svg{width:15px;height:15px}
 .modes b{font-size:.77rem}.modes small{font-size:.63rem}
 .modes .check{top:5px;right:5px}
 .tier,.rival,.page .cta,.page .field{margin-top:8px}
 .tier>label,.rival>label{width:37px}
 .rival .selectbox,.rival select,.tier .tabs button{min-height:32px}
 .page .cta{min-height:36px}.pane .help,.pane .copy{margin:6px auto 0;font-size:.66rem}
 .tag{top:39%}.tag em{font-size:1rem}
 .sign{top:7%}.sign b{font-size:.75rem}
}
dialog[data-page="play"] .haze,dialog[data-page="result"] .haze{background:var(--mist);opacity:.4}
dialog[data-page="play"] .scene,dialog[data-page="result"] .scene{display:none}
dialog[data-page="play"] main,dialog[data-page="result"] main{inset:calc(var(--top) + 50px * var(--szTop,1) + 5px) 0 0;height:auto;overflow:auto;display:block;width:100%;padding:0 12px var(--foot);backdrop-filter:blur(7px)}
main .play,main .result{display:block;width:min(100%,470px);height:auto;max-height:none}
.play .scorecard,.result .scorecard{margin:12px auto;max-width:none}
.play .rules{color:var(--tx);text-shadow:var(--lift)}
.play .end,.pause-card .btn{background:var(--panel);border:1px solid var(--glass-line)}
.result .scorecard{margin-top:clamp(10px,13vh,158px)}
.result .chapter,.play .chapter{justify-content:center}
.result h1{margin:20px 0 0;font-family:var(--song);letter-spacing:.14em;font-size:1.22rem}
@media(min-width:480px) and (max-height:550px){
 main .play{display:grid;grid-template-columns:1fr 1fr;align-items:center;justify-items:center;gap:0 13px;width:min(100%,720px)}
 .play .scorecard{width:100%;margin:6px 0;padding:8px 15px}
 .play .field-grid{width:min(100%,70dvh);grid-column:2;grid-row:1/3;margin:4px auto}
 .play .end{margin:4px 0 0}
 .play .big{font-size:1.65rem}
 .play .chapter em{font-size:1rem}
 .result .scorecard{margin:2px auto;padding:10px}
 .result h1,.result .big{margin-top:5px}.result .big{font-size:1.9rem}
}
@keyframes breathing{50%{transform:translateY(1.7px)}}
@media(prefers-reduced-motion:no-preference){dialog:not(.quiet) .breath{animation:breathing 3s ease-in-out infinite}}
.identity{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.identity h1{font:600 1.26rem var(--serif);letter-spacing:.05em}.identity small{font-size:.72rem}.headbtn svg{stroke-width:1.5}
.scene .tag[data-do="back"]{display:none} .book .inside{margin:0}
@media(max-width:360px){.modes .medal{display:none}.modes button{justify-content:center}.pane .tabs button{font-size:.72rem}}

/* Keep the scene clear of the panel on short phones, including landscape keyboards. */
@media(max-width:799px) and (orientation:portrait) and (min-height:706px){
 dialog{--pad:clamp(301px,37%,330px)}
}
@media(max-width:599px) and (max-height:600px) and (orientation:portrait){
 dialog{--pad:251px}
 .arena .titleline{margin-bottom:6px}
 .arena .chapter em{font-size:1.1rem}
 .pane .help{font-size:.64rem;letter-spacing:0}
 .arena .tier,.arena .rival,.arena .cta{margin-top:7px}
 .arena .cta,.edit .cta{min-height:33px;padding:6px 10px}
 .pane .tabs.hats button{padding:5px 1px}.edit .field,.edit .field input{min-height:36px}
 .page.play .field-grid{width:39dvh}
 .page.play .end{min-height:30px;margin:5px auto 0;padding:4px 9px}
 .page.play .scorecard{padding:7px;margin:5px auto}
 .page.play .scorebar{margin:1px auto}
 .page.play .chapter em{font-size:1.15rem}
 .scene .sign{top:4%}
}
@media(max-width:599px) and (orientation:landscape) and (max-height:510px){
 dialog{--side:52%;--pad:0px}
 #vista{height:100%;mask-image:none;transform:translateX(-26%) scale(1.35)}
 .scene{bottom:8px}
 .sign em{font-size:19px}.sign small{display:none}
 .pet-object{width:55%;height:50%}
 main{inset:65px 9px 9px auto;height:auto;width:var(--side)}
 main .page{max-height:100%}
 .modes .medal,.chapter em{display:none}
 .scene .tag{top:22%;left:4%}
}
@media(orientation:landscape) and (max-height:550px){
 .sign{right:6%;top:4%}
 .sign em{font-size:1.2rem}
 .scene .tag{top:27%}
 .scene .tag em{font-size:1rem}
 .page .pane{padding:10px 12px}
 .page .titleline{margin:0 0 6px}
 .pane .cta,.play .btn{min-height:34px;padding:6px 10px}
 .page .field,.page .field input{min-height:32px;margin-top:0}
 .page .field{margin-top:8px}
 .page .chapter em{font-size:1.12rem}
 .page .tools .medal{height:32px;width:32px}
 .page .tools{padding-top:7px;margin-top:7px}
 .page .modes button{padding-block:6px}
 .field-grid .pause-card{gap:5px}
}
@media(min-width:800px) and (min-height:1000px){
 #vista{transform:translateX(calc(-.4 * var(--side))) scale(1.38)}
}
@media(min-width:1000px) and (min-height:580px){
 .pane .modes b,.pane .cta{font-size:.9rem}
 .pane .chapter em{font-size:1.55rem}
 .pane .help,.pane .log,.pane .copy,.pane .tier,.pane .rival label,.pane .tabs button{font-size:.8rem}
}
@media(max-width:799px) and (orientation:portrait){
 dialog[data-page=arena] #vista,dialog[data-page=records] #vista{transform:scale(1.18);transform-origin:50% 65%}
}
.touch:focus-visible{border-radius:50%}
dialog[data-page=arena] .scene button,dialog[data-page=pet] .scene button{min-height:44px}
.scene .touch:active{transform:translateY(2px)}
@media(pointer:coarse){.field input,.selectbox select{font-size:16px}}
@media(orientation:landscape) and (max-height:360px){
 .play .field-grid{width:min(100%,calc(100dvh - 91px))}
 .page.play .rules,.pane .help{font-size:.63rem}
 .arena .cta{margin-top:5px}
 .scene .tag{top:19%}
}


</style><dialog aria-label="紫罗兰"><div class="shell"><div id="vista" inert></div><div class="haze"></div><header></header><div class="scene"></div><main></main></div><div hidden class="message" role="alert"></div></dialog>`;
const q=s=>root.querySelector(s), dialog=q('dialog'), main=q('main');
const html=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icons={
 back:'M15 5l-7 7 7 7',down:'M5 8l7 7 7-7',pause:'M8 5v14M16 5v14',resume:'M7 4l12 8-12 8Z',
 pet:'M6 13c-5 6 0 9 4 7q2-1 4 0c4 2 9-1 4-7q-6-7-12 0ZM4 6a1.6 2.2 0 1 0 .01 0M9 3a1.6 2.2 0 1 0 .01 0M15 3a1.6 2.2 0 1 0 .01 0M20 6a1.6 2.2 0 1 0 .01 0',
 arena:'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.4m2-2h.4',
 heart:'M12 21C-4 11 4-2 12 7 20-2 28 11 12 21Z',dress:'M9 4q3 5 6 0l7 4-3 4-2-1v9H7v-9l-2 1-3-4Z',
 pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1 1-5ZM14 6l4 4',
 bow:'M11 11Q1 0 2 12t9 1m2-2Q23 0 22 12t-9 1m-3 2-4 6m8-6 4 6M10 10h4v4h-4Z',
 crown:'M5 17 2 6l6 5 4-8 4 8 6-5-3 11ZM6 20h12',
 book:'M12 6Q6 3 2 5v14q6-2 10 1 4-3 10-1V5q-4-2-10 1v14',
 cup:'M7 4h10v5c0 8-10 8-10 0ZM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v5m-4 0h8',
 feed:'M2 11h20q-1 9-10 9T2 11ZM6 11a4 4 0 0 1 3-5 4 4 0 0 1 7 1q4 0 3 4',
 fun:'M12 21a9 9 0 1 1 .01 0ZM5 6q9 0 13 13M5 18Q7 8 18 5',
 rest:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12ZM15 4h5l-5 6h5',
 snack:'M12 3a9 9 0 1 0 9 9q-4 0-4-4-5 0-5-5ZM8 10h.5m4 5h.5M7 15h.5',
 star:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="ico" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(id,t,cls='',extra='')=>`<button type="button" data-do="${id}" class="${cls}" ${extra}>${t}</button>`;
const choices=(id,items,n)=>`<div class="tabs">${items.map((t,i)=>btn(id+i,t,'',`aria-pressed="${n===i}"`)).join('')}</div>`;
const kinds=['奶油猫','垂耳兔','焦糖犬'], hats=['自然','蝴蝶结','小皇冠','星星帽'],levels=[0,2,3,5];
const names=['奶芙','云朵','布丁'],modes=['星点速击','记忆回路'],tiers=['休闲','标准','高手'];

// Small sculpted companion on the foreground rug. All light and shadow are local to the SVG.
function companion(p,joy=false){
 const k=p.kind, tone=['#eddccf','#f3e5ef','#ce9e86'][k], ear=['#d2abb5','#e1bfd3','#956874'][k], patch=['#dcc2bf','#f2dde7','#b98574'][k];
 const eye=(x)=>joy?`<path d="M${x-5} 0q5-7 10 0" stroke="#5c4967" stroke-width="2.7" stroke-linecap="round" fill="none"/>`:
 `<g transform="translate(${x} 0)"><ellipse cy="1" rx="5.9" ry="7.2" fill="#fff9"/><ellipse rx="5.4" ry="6.7" fill="url(#iris)"/><circle cx="-1.5" cy="-2.8" r="1.95" fill="white"/><circle cx="2" cy="3" r=".94" fill="white"/></g>`;
 const earShape=[
  '<path d="M-48-10Q-58-65-47-61Q-29-58-13-32" fill="url(#fur)"/><path d="M-44-19Q-52-59-44-55Q-30-49-25-36Z" fill="url(#inner)"/>',
  '<path d="M-14-29C-29-65-65-50-71-1C-76 39-44 42-42 16L-32-17Z" fill="url(#softFur)"/><path d="M-47-28C-63-27-72 20-63 21Q-51 24-47-28" fill="url(#inner)" opacity=".75"/>',
  '<path d="M-19-26C-24-47-48-43-55-30Q-78 10-57 25Q-40 38-35 9Z" fill="url(#patch)"/><path d="M-42-33Q-62-23-62 6" fill="none" stroke="#ffefe4" stroke-width="3" opacity=".32"/>'
 ][k];
 const pair=s=>s+'<g transform="scale(-1 1)">'+s+'</g>';
 const outfits=[
 '',
 '<g fill="url(#silk)" stroke="#a282b7" stroke-width=".6"><path d="M0 38C-30 22-26 36-23 47Q-21 53 0 42Q26 59 23 40C24 29 19 28 0 38Z"/><path d="M-4 39l-10 18 8-3 4 4 3-15 5 16 4-5 7 2-13-17Z"/><ellipse cy="40" rx="6" ry="5" fill="url(#pearl)"/></g>',
 '<g transform="translate(0 -42) rotate(6)"><path d="M-19 3-23-19-11-10 0-26 10-10 22-19 18 3Q0-1-19 3" fill="url(#gold)" stroke="#b7967e" stroke-width=".8"/><circle cy="-24" r="3.5" fill="url(#pearl)"/><path d="M0-15l4 6-4 5-4-5Z" fill="#9664b7"/></g>',
 '<g transform="translate(6 -38) rotate(10)"><path d="M-28 0Q-19-20 7-40L26 0Z" fill="url(#silk)"/><path d="M-28-2Q0-6 25-3" stroke="url(#pearl)" stroke-width="7" stroke-linecap="round"/><path d="M7-49l4 8 9 1-7 6 1 8-7-4-8 4 2-8-7-6 9-1Z" fill="url(#gold)"/></g>'
 ];
 return `<svg viewBox="-125 -94 250 214" role="img" aria-label="${kinds[k]}"><defs>
 <radialGradient id="fur" cx=".39" cy=".27" r=".72"><stop stop-color="#fffefa"/><stop offset=".56" stop-color="${tone}"/><stop offset=".89" stop-color="#c0aed0"/><stop offset="1" stop-color="#f5e8ff"/></radialGradient>
 <radialGradient id="softFur" cx=".39" cy=".4" r=".72"><stop stop-color="#fff"/><stop offset=".44" stop-color="${tone}"/><stop offset="1" stop-color="#a592bc"/></radialGradient>
 <radialGradient id="patch" cx=".39" cy=".24" r=".8"><stop stop-color="${patch}"/><stop offset=".62" stop-color="${ear}"/><stop offset="1" stop-color="#88748e"/></radialGradient>
 <radialGradient id="iris" cx=".47" cy=".25" r=".78"><stop stop-color="#2b2036"/><stop offset=".52" stop-color="#4d3d5e"/><stop offset=".9" stop-color="#9f7d9e"/><stop offset="1" stop-color="#443457"/></radialGradient>
 <radialGradient id="blush"><stop stop-color="#ec99a8" stop-opacity=".56"/><stop offset="1" stop-color="#e693b6" stop-opacity="0"/></radialGradient>
 <linearGradient id="inner" x2=".3" y2="1"><stop stop-color="#af849e"/><stop offset=".6" stop-color="#f0bdc8"/><stop offset="1" stop-color="#f7e4e0"/></linearGradient>
 <linearGradient id="silk" x2=".1" y2="1"><stop stop-color="#edeaff"/><stop offset=".45" stop-color="#c5aadd"/><stop offset=".88" stop-color="#8c74ae"/><stop offset="1" stop-color="#d5bce5"/></linearGradient>
 <linearGradient id="gold"><stop stop-color="#c79b76"/><stop offset=".36" stop-color="#fff6dc"/><stop offset=".7" stop-color="#d4a669"/><stop offset="1" stop-color="#fff4cd"/></linearGradient>
 <radialGradient id="pearl" cx=".36" cy=".17" r=".82"><stop stop-color="#fff"/><stop offset=".62" stop-color="#f5ecff"/><stop offset=".9" stop-color="#cebfe3"/><stop offset="1" stop-color="#a493c7"/></radialGradient>
 <radialGradient id="shade"><stop stop-color="#402258" stop-opacity=".53"/><stop offset="1" stop-color="#553266" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cy="92" rx="124" ry="28" fill="url(#shade)"/>
 <path d="M-97 68Q-104 87-89 92C-49 112 51 112 89 92Q104 84 97 68" fill="url(#silk)"/>
 <path d="M-96 83C-68 106 66 106 96 83" fill="none" stroke="url(#gold)" stroke-width="1.6"/>
 <ellipse cy="69" rx="99" ry="25" fill="url(#pearl)" stroke="#fff" stroke-width=".8"/>
 <ellipse cy="69" rx="86" ry="19" fill="url(#shade)"/>
 <ellipse cy="76" rx="67" ry="15" fill="url(#shade)"/>
 <g class="${joy?'boop':''}">
 ${k===1?'<circle cx="42" cy="57" r="17" fill="url(#pearl)"/>':'<path d="M25 56C57 91 106 37 76 25C57 21 76 56 29 40" fill="url(#softFur)"/><path d="M68 40Q85 50 81 23Q62 15 68 40" fill="url(#patch)" opacity=".72"/>'}
 <path d="M-24 15C-40 30-50 67-29 72Q0 81 29 72C50 67 40 30 24 15Z" fill="url(#softFur)"/>
 <ellipse cy="45" rx="23" ry="26" fill="url(#pearl)" opacity=".82"/>
 ${pair('<ellipse cx="-34" cy="60" rx="17" ry="14" fill="url(#fur)"/><path d="M-25 34Q-39 78-20 80Q-9 82-11 71L-9 43" fill="url(#fur)"/>')}
 <path d="M-28 31Q0 45 28 31" stroke="url(#silk)" stroke-width="7" fill="none"/>
 <path d="M0 37l3 5 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1Z" fill="url(#gold)"/>
 <ellipse cy="31" rx="39" ry="11" fill="url(#shade)"/>
 <g class="breath">
 ${pair(earShape)}
 <path d="M0-46C-35-46-48-24-50-3C-54 19-36 35 0 35C36 35 54 19 50-3C48-24 35-46 0-46Z" stroke="#f8effc" stroke-width=".8" fill="url(#fur)"/>
 ${k===0?'<path d="M-30-37q8 20 12-5M-9-45q8 33 15 0M14-44q2 21 14 5" fill="url(#patch)" opacity=".64"/>':k===2?'<path d="M0-45C-6-18-15-8-26 2Q0 19 26 2C14-8 6-18 0-45" fill="#fffcf1" opacity=".88"/>':''}
 ${pair('<ellipse cx="-32" cy="10" rx="14" ry="9" fill="url(#blush)"/><ellipse cx="-7" cy="13" rx="12" ry="9" fill="#fffaf2" opacity=".62"/>')}
 <g class="eyes">${eye(-21)+eye(21)}</g>
 <path d="M-5 7Q0 4 5 7Q6 9 0 12Q-6 9-5 7" fill="${k===2?'#5a4050':'#bb8093'}"/>
 <path d="M-7 14Q-3 18 0 12Q3 18 7 14" fill="none" stroke="#744e63" stroke-width="1.15" stroke-linecap="round"/>
 ${k?'':pair('<path d="M-35 7l-24-4m24 9-23 4" fill="none" stroke="#927890" stroke-width=".8"/>')}
 ${outfits[p.hat||0]}
 </g></g>
 ${joy?'<path d="M62-42C38-59 55-72 62-61C73-72 86-58 62-42Z" fill="url(#inner)" stroke="#fff"/>':''}
 </svg>`;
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

// The app view has its own camera. Do not change the user's selected furniture, window or desktop page.
let vista=q('#vista');
let studio,sceneKey='',loaded=false,resizeJob,sceneObserver,styleObserver,previousSize='';
const activeRoom=()=>['adopt','pet','edit','diary'].includes(page)?'pet':'arena';
function themeSync(){
 dialog.classList.toggle('quiet',document.body.classList.contains('ib-reduce'));
 const night=document.body.classList.contains('theme-infernal');
 dialog.classList.toggle('dark',night);
 if(studio && (studio.get().theme==='N')!==night)studio.set({theme:night?'N':'L'});
}
function showScene(){
 if(!dialog.open)return;
 const type=activeRoom(),spot=type==='pet'?1:2;
 const pause=page==='play'||document.hidden;
 if(studio){
  if(pause){if(loaded)studio.pause(true);return}
  studio.pause(false);
  if(sceneKey!==type){sceneKey=type;studio.set({page:spot})}
  return;
 }
 if(!window.IBGardenBoot||!window.IBGardenHTML){vista.classList.add('fallback');return}
 try{
  sceneKey=type;loaded=false;
  const options=window._gdLifeOptions?.()||{scene:'room',r3:'gaming',mode:'far',theme:dialog.classList.contains('dark')?'N':'L'};
  const garden=vista.attachShadow({mode:'open'});
  garden.innerHTML=`<style>${window.IBGardenCSS}
  #apps,#clock,#dots,#stats,#pname,#gd-load,#stage #gd-btn,#gd-panel,#stage #tabs,#stage #topbar,#theme-drop{display:none!important}
  #stage{max-width:none;pointer-events:none}
  </style><div class="gd-r">${window.IBGardenHTML}</div>`;
  const rt=garden.querySelector('.gd-r');
  rt.style.setProperty('--gd-top','12px');
  studio=window.IBGardenBoot(garden,rt,{...options,life:type});
  const api=studio;
  const reveal=()=>{
   if(studio!==api||!dialog.open)return;
   loaded=true;vista.classList.add('ready');
   if(page==='play'||document.hidden)api.pause(true);
  };
  api.onLoaded=reveal;
  api.onState=()=>{if(!loaded&&api.settled)reveal()};
  previousSize=vista.clientWidth+'x'+vista.clientHeight;
  sceneObserver=new ResizeObserver(()=>{
   clearTimeout(resizeJob);
   resizeJob=setTimeout(()=>{
    if(!dialog.open||studio!==api)return;
    const size=vista.clientWidth+'x'+vista.clientHeight;
    if(size!==previousSize){previousSize=size;api.set({rebuild:true,page:activeRoom()==='pet'?1:2})}
   },175);
  });
  sceneObserver.observe(vista);
 }catch(e){console.warn('Sanctuary room',e);vista.classList.add('fallback')}
}
function closeScene(){
 clearTimeout(resizeJob);sceneObserver?.disconnect();styleObserver?.disconnect();
 if(studio){studio.destroy();studio=null}
 // Discard the previous scene's listeners and keep late callbacks away from the next room.
 const next=vista.cloneNode(false);next.classList.remove('ready','fallback');
 vista.replaceWith(next);vista=next;q('.scene').replaceChildren();
 loaded=false;sceneKey='';
}
const rooms={pet:['Companion','宠物小屋'],arena:['Arcade','电竞房']};
const nav=(id,ic,title)=>btn(id,icon(ic),'headbtn',`aria-label="${title}" title="${title}"`);
const tag=(a,ic,en,cn,cls='')=>btn(a,`<span class="dot">${icon(ic)}</span><span><em>${en}</em><small>${cn}</small></span>`,'tag '+cls);
const chapter=(en,cn)=>`<h2 class="chapter"><em>${en}</em><span>${cn}</span></h2>`;
const bar=(en,cn,extra='')=>`<div class="spread titleline">${chapter(en,cn)}${extra}</div>`;
const pane=s=>`<section class="pane"><div class="inside">${s}</div></section>`;
const field=(v,placeholder='')=>`<label class="field"><span>名字</span><input id="petname" maxlength="12" autocomplete="off" placeholder="${html(placeholder)}" value="${html(v)}">${icon('pen')}</label>`;
function decorate(p,joy=false){
 const pet=activeRoom()==='pet',adopting=page==='adopt',editing=page==='edit';
 const [en,cn]=rooms[activeRoom()];
 const days=p?.born?Math.max(1,Math.floor((Date.now()-p.born)/86400000)+1):0;
 const sub=pet?(adopting?'初次相遇':editing?'试穿装扮':`相伴第 ${days} 天`):`${tiers[tier]} · 最佳 ${data.best[mode+'-'+tier]||0} 分`;
 let pin='';
 if(editing)pin=tag('back','back','Return','回小屋');
 else if(page==='diary'||page==='records')pin=tag('back','back','Return','返回');
 else if(!adopting)pin=tag('journal','book',pet?'Diary':'Records',pet?'成长日记':'最近战绩');
 const figure=pet?`<div class="pet-object">${p?.name&&!editing?btn('pat',companion(p,joy),'touch','aria-label="摸摸头"'):companion(p)}</div>`:'';
 q('.scene').innerHTML=`<div class="sign"><em>${en}</em><b>${cn}</b><small>${sub}</small></div>${pin}${figure}`;
}
function render(view,content,keep=false,visual=null,joy=false){
 const last=q('.pane')?.scrollTop||0;page=view;
 const pet=activeRoom()==='pet',playing=page==='play',other=pet?'arena':'pet';
 dialog.dataset.page=view;
 q('header').innerHTML=nav('back','back',view==='pet'||view==='adopt'||view==='arena'?'回到桌面':'返回')+
 `<strong>${({adopt:'初次相遇',edit:'衣橱',diary:'成长日记',records:'最近战绩',play:modes[mode],result:'对局结算'})[view]||rooms[activeRoom()][1]}</strong>`+
 (playing?nav('pause','pause','暂停'):nav(other,other,rooms[other][1]));
 dialog.setAttribute('aria-label',rooms[activeRoom()][1]);
 main.innerHTML=`<div class="page ${view}">${content}</div>`;
 main.scrollTop=0;
 if(keep&&q('.pane'))q('.pane').scrollTop=last;
 if(!playing&&page!=='result')decorate(visual||data.pet,joy);
 else q('.scene').replaceChildren();
 showScene();
}
function entries(pet){
 if(pet)return data.log.map(x=>`<div class="log"><time>${stamp(x.time)}</time>${html(x.text)}</div>`).join('');
 return data.history.map(g=>`<div class="log"><time>${stamp(g.time)}</time><span class="nowrap">${modes[g.mode]} · ${tiers[g.tier]}<br><small>对阵 ${html(g.name)}</small></span><b class="${g.score>g.goal?'accent':''}">${g.score} : ${g.goal}</b></div>`).join('')||`<div class="empty">${icon('cup')}完成第一局后，这里会记下比分。</div>`;
}
function journal(pet,full=false){
 const heading=bar(pet?'Diary':'Records',pet?'成长日记':'最近战绩', full?btn('back',icon('back')+'返回','smallbtn'):`<small>最近 ${pet?20:10} 条</small>`);
 return `<section class="pane ${full?'drawer':'book'}">${heading}${entries(pet)}</section>`;
}
function adoption(keep=false){
 const draft=q('#petname')?.value||'';
 render('adopt',pane(bar('Welcome','选择伙伴')+choices('kind',kinds,kind)+field(draft,names[kind])+
 btn('adopt',icon('pet')+'领养'+kinds[kind],'btn cta')+'<p class="copy">小屋里只能住一只宠物。领养后可以改名、换装。</p>'),keep,{kind,hat:0});
}
function meter(name,ic,v,color){return `<div><div class="spread"><b>${icon(ic)}${name}</b><small>${v}</small></div><div class="track"><i style="width:${v}%;--bar:${color}"></i></div></div>`}
function home(joy=false){
 const p=data.pet;if(!p)return adoption();
 const tip=p.food<30?'肚子饿啦，想吃点东西。':p.energy<25?'有点困了，让我睡一会儿吧。':p.mood<40?'今天可以陪我玩一会儿吗？':'轻点我的脑袋，或者陪我玩一会儿吧。';
 render('pet',pane(`<div class="spread titleline"><div class="identity"><h1>${html(p.name)}</h1><small>Lv. ${level(p)} · ${kinds[p.kind]}</small></div>${btn('edit',icon('dress')+'衣橱','smallbtn')}</div>
 <div class="meters">${meter('饱腹','feed',p.food,'#b5869e')+meter('心情','heart',p.mood,'#b18dd0')+meter('体力','bolt',p.energy,'#818ebe')}</div>
 <div class="bond"><small>${icon('heart')}亲密度</small><div class="track"><i style="width:${p.xp%100}%"></i></div><small>${p.xp%100} / 100</small></div>
 <div class="note" role="status">${html(notice||tip)}</div>
 <div class="tools">${['feed','fun','rest','snack'].map((a,i)=>btn(a,`<span class="medal">${icon(a)}${i===3?'<em>'+data.snacks+'</em>':''}</span>`+['喂食','陪玩','休息','给零食'][i])).join('')}</div>`)+journal(true),joy,p,joy);
}
let hat=0;
function edit(keep=false){
 const p=data.pet;
 const styles=hats.map((t,i)=>btn('hat'+i,icon(['pet','bow','crown','star'][i])+t+(level(p)<levels[i]?'<small>'+levels[i]+' 级</small>':''),'',`aria-pressed="${hat===i}" ${level(p)<levels[i]?'disabled':''}`)).join('');
 render('edit',pane(bar('Wardrobe','衣橱',`<small>Lv. ${level(p)}</small>`)+`<div class="tabs hats">${styles}</div>`+
 field(keep?q('#petname').value:p.name)+btn('rename','保存装扮和名字','btn cta')+
 '<p class="copy">每积累 100 点亲密度升一级，逐步解锁新装扮。</p>'),keep,{...p,hat});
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
  if(a==='snack'&&!d.snacks){notice='零食吃完啦，去电竞房对战得分就能获得。';return}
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

function lobby(keep=false){
 match=null;
 const rivals=friends.map((c,i)=>`<option value="${i}" ${opponent===String(i)?'selected':''}>${html(c)} · 好友模拟</option>`).join('');
 const modesUI=modes.map((t,i)=>btn('mode'+i,`<span class="medal">${icon(i?'grid':'bolt')}</span><span><b>${t}</b><small>${i?'按顺序复现':'15 秒点亮星'}</small></span><i class="check"></i>`,'',`aria-pressed="${i===mode}"`)).join('');
 render('arena',pane(bar('Challenge','对战',`<small>${icon('snack')}零食 × ${data.snacks}</small>`)+`<div class="modes">${modesUI}</div>
 <div class="tier"><label>难度</label>${choices('tier',tiers,tier)}</div>
 <div class="rival"><label for="rival">陪练</label><div class="selectbox"><select id="rival"><option value="">小紫 · 电脑陪练</option>${rivals}</select>${icon('down')}</div></div>
 ${btn('start',icon('arena')+'开始挑战','btn cta')}
 <p class="help">本机模拟 · 超过 ${goal()} 分获胜 · 得分送零食，胜利多一份</p>`)+journal(false),keep);
}
function start(){
 match={score:0,goal:goal(),name:friends[opponent]||'小紫',seq:[],turn:0,phase:'ready',elapsed:0,paused:false,cell:-1};
 render('play',`<section class="center scorecard">${chapter(mode?'Memory':'Starlight',tiers[tier])}
 <div class="scorebar"><div><small>我</small><div class="big accent" id="score">0</div></div><span>vs</span>
 <div><div class="nowrap mut">${html(match.name)}</div><div class="big" id="rivalScore">${mode?match.goal:0}</div></div></div>
 <div class="track"><i id="progress" style="width:${mode?0:100}%"></i></div><h2 id="hint" tabindex="-1" aria-live="${mode?'polite':'off'}">准备</h2></section>
 <div class="field-grid"><div class="board">${Array.from({length:9},(_,i)=>btn('cell'+i,i+1,'',`aria-label="格子 ${i+1}"`)).join('')}</div>
 <div class="pause-card" hidden>${btn('resume',icon('resume')+'继续游戏','btn')+btn('abandon','放弃并返回','btn')}</div></div>
 <div class="center"><p class="rules">${mode?'依次复现亮起的格子，答对一轮加 1 分。点错结束，最多 10 轮。':'点击亮星或按数字键 1–9。击中加 1 分，点错扣 1 分。'}</p>
 ${btn('leave','退出本局','btn end')}</div>`);
 match.cells=Array.from(root.querySelectorAll('.board button'));
 q('#hint').focus({preventScroll:true});
 match.last=performance.now();frame();
}
function pause(leave=false){
 const g=match;if(!g||g.done||page!=='play')return;
 g.paused=leave||!g.paused;
 q('.board').style.visibility=g.paused?'hidden':'';
 q('.pause-card').hidden=!g.paused;
 q('.end').hidden=g.paused;
 const control=q('[data-do="pause"]');
 control.innerHTML=icon(g.paused?'resume':'pause');
 control.title=g.paused?'继续':'暂停';control.setAttribute('aria-label',control.title);
 if(g.paused){
  cancelAnimationFrame(g.frame);
  hint(leave?'放弃本局将不计入战绩':'已暂停');
 }else{
  g.last=performance.now();
  if(g.phase==='show'||g.phase==='repeat')next();
  if(g.phase==='miss')hint('顺序有误');
  frame();
 }
}
function result(g,reason,win,saved,best,bonus){
 render('result',`<section class="center scorecard">${chapter('Result',modes[mode])}
 <h1>${win?'挑战胜利':g.score===g.goal?'势均力敌':'再接再厉'}</h1>
 <div class="big accent">${g.score} : ${g.goal}</div><p>我 vs ${html(g.name)} · ${tiers[tier]} · ${reason}</p>
 <div class="note">${!saved?'本局未能保存，请检查浏览器存储空间。':(best?'刷新个人纪录！ ':'')+(bonus?'宠物零食 +'+bonus:'得分后可获得宠物零食')}</div>
 ${btn('start','再来一局','btn cta')}<div class="tabs">${btn('arena','回大厅')+btn('pet','去宠物小屋')}</div></section>`);
}

function goal(){return (mode?[2,4,7]:[8,16,26])[tier]}

function randomCell(previous){let n;do{n=Math.floor(Math.random()*9)}while(n===previous);return n}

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

 result(g,reason,win,saved,best,bonus);
}
function back(){
 if(page==='play')return pause(true);
 if(page==='edit'||page==='diary')return home();
 if(page==='result'||page==='records')return lobby();
 closeScene();dialog.close();host.classList.remove('open');page='';match=null;main.innerHTML='';
}
async function action(a){
 if(!a)return;
 if(a.startsWith('cell'))return hit(+a.slice(4));
 if(busy)return;
 busy=true;
 try{
  if(a==='back')return back();
  if(a==='journal')return render(activeRoom()==='pet'?'diary':'records',journal(activeRoom()==='pet',true));
  if(a==='pause'||a==='leave'||a==='resume')return pause(a==='leave');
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
  themeSync();
  if(view==='pet')home();else lobby();
  dialog.showModal();host.classList.add('open');
  showScene();styleObserver=new MutationObserver(themeSync);styleObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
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
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='play'&&!match.paused)pause();if(dialog.open)showScene()});
})();
