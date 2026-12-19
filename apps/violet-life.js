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
:is(#vista,#still){position:absolute!important;display:block!important;pointer-events:none;contain:strict;left:0;right:0;top:0;height:calc(100% - var(--pad) - var(--foot) + 88px);mask-image:linear-gradient(#000 calc(100% - 75px),transparent);transition:opacity .42s;opacity:0}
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
 :is(#vista,#still){height:100%;mask-image:none;transform:translateX(calc(-.5 * var(--side))) scale(1.42);transform-origin:center 55%}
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
 :is(#vista,#still){transform:translateX(calc(-.46 * var(--side))) scale(1.6)}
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
 :is(#vista,#still){height:100%;mask-image:none;transform:translateX(-26%) scale(1.35)}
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
 :is(#vista,#still){transform:translateX(calc(-.4 * var(--side))) scale(1.38)}
}
@media(min-width:1000px) and (min-height:580px){
 .pane .modes b,.pane .cta{font-size:.9rem}
 .pane .chapter em{font-size:1.55rem}
 .pane .help,.pane .log,.pane .copy,.pane .tier,.pane .rival label,.pane .tabs button{font-size:.8rem}
}
@media(max-width:799px) and (orientation:portrait){
 dialog[data-page=arena] :is(#vista,#still),dialog[data-page=records] :is(#vista,#still){transform:scale(1.18);transform-origin:50% 65%}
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


#still{background-position:50% 66%;background-size:cover;background-repeat:no-repeat;opacity:1;transition:none}
#vista.ready+#still{opacity:0;transition:opacity .21s ease-in}
#vista.ready{transition:none}
@media(prefers-reduced-motion:reduce){#vista.ready+#still{transition:none}}

</style><dialog aria-label="紫罗兰"><div class="shell"><div id="vista" inert></div><div id="still" inert></div><div class="haze"></div><header></header><div class="scene"></div><main></main></div><div hidden class="message" role="alert"></div></dialog>`;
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
const still=q('#still');
// Native room previews are bundled locally, independent of WebGL, canvas and the image cache.
const previews={
 "L1": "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",
 "L2": "/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAgFBgcGBQgHBgcJCAgJDBMMDAsLDBgREg4THBgdHRsYGxofIywlHyEqIRobJjQnKi4vMTIxHiU2OjYwOiwwMTD/2wBDAQgJCQwKDBcMDBcwIBsgMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDD/wAARCAGYAhgDASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAAECAwQFBgf/xABNEAABAwEEBQYKBwYGAgICAwABAAIDEQQSITEFE0FRYTJScYGRsRQVIjNyc6HB0fAGI0JTkpOyNENUgtLhByRiY6LCJfF0gxZEFzU2/8QAGQEBAQEBAQEAAAAAAAAAAAAAAAECAwQF/8QAJREBAQEAAgIDAQABBQEAAAAAAAERAhIhMQMTQVFhBBQycYFC/9oADAMBAAIRAxEAPwD0oGGSKcFOiA3gvruSIbwWDQw8i1f/ACH+5dK7wWDQoq21f/Jf7kG2gTA4Kd3gi6iIUqnTGqnTgnd4exBADggCqnTgiiCNOCKKdDuSpwUEaIopURRURomBRSoUqcFBJmC1QPOCyDNWxuIKliukwh7aHaqopHWK1tmDatHkvbTBzTmEoH5K+aMSMrtXGz8rUqi0RCw24as3rPML8bt4OXwWkgFtQoWdnhllfYH+djrJAScTzm/PuUbBLrI7juU3Aqf9rTIoVYzEUQ9uKGYFEZJHOsdvhtLRyXCtNo2q23RizaUeGebk+sbQYUOPfVTtkWshPQovPhOhoZafWWV2qd6JyPuV/Zf/ABVjxVtVimatsB1kI3qidvBWeGa57xjuVZC0St2UVJau0ZQoiilRFCqIgIopUoiigjTHBTYEUKkwILoRwW6FuWCywjFbom0C5cmoyW6pcGtFTu3q7TDQLbZrI0C7Zog3DfTH3J2SLwnS8LCKgPDjXhj7lWx3hWkZ7RSoc80PDZ7Fn9/6a/F9LrAFlmOK1zZLDMcVeLNZpDip2JgvOmeMGKuTHLM4BXztLIY7MzlSZrqzVIeRG+0E/WSG4zhx965rqSzYD6uPAdK16RlDfJjyb9Wwd57cOpURsuMDd2fErRAUlJKhRUaJKZRjtQRpwWuCLVNBcBePsUbNEK35B0BaAKY0qiIig6e5Re4RtrTgAFN7roLnKDGEuvv5Wwc0IEyPEucKvPs4KvSI+uZ6DVppVZ9Ij61vq2oMdEpB5MXpP7mqdEpB5MQ/1P7mopUqEiFKnCtUUQQA7EUU7vBKlUVCg3Ip1KVOCCMKUQQASop3UqcEEabUKVDsQg6AGFKKTI3vddjYXHcFcYHNcQ5pDhsKy2vS3iWRr2EiZwwAFcFN/iKbZbYbHhLeL+aBiubou3w2czNmY9mtlMgdTAA0StMnhlodM2+I5SA+QNJAqa4gbqddBvWSzPdNXVXy+9qw27WoI4fOKLj1MTXSxayNpezO8MkBc6yad8WwiwlxEcgrIG0cBwquuyO8wObUtIqCmpYqARTgVfqHgBxYQ05GmCNSdyaiiidFfqTuQIXbk1FACKK/Uu3I1J3Joooiiv1J3Jak7k0U04IorxC7cjUncmiinSmMFdqXbkao7k0OJ2K3wPqsLYyNi0wgjYufKNRKdjopGyw+S5hvNO4ott1skWkIG0inNJGj7L9o9/atIZfZQ9SrswDZH2S0G7DaMK8x+xy5/wCW4swewOCrpQqFjL4ZH2WYXXxmlFoe2hRCAvNIVGjmtbbpbHJ5MdrYWdDth+d60MzWbSDXMuTxmjoyHA9Ce/BEbFVr3RPFHNJBG47QrJ2qVvLRbYrVHhHamCQcD9odverpGXm1orv6VyZWrOQuhNEdyzOiO5dZWGeiKK4xHcjVGuS1qKaIp0q7VO3I1R3JopA3KbBsVgiO5TZEa5KaqyBq2gXYyVVBGQRgrbT5EBXK+a1FWjzqorda8jHFcaTvcaDuUNGx3YQSM8VKYavQkMY5VqmLsea3CnbitEbbkICz/a1VE5WGU5rXaDiVjkNKldOMc6VlYHz3nDyWCpSdIfrLTk5x1cfDee/sVrmmKytjb5yYrFpCWn1cf2fq2e89vcuiMgpJNe+xGLrelWJsaGMDRsCZCqo0SIUktqBUVlnh1jiTg0ZpRxmR4aBitjGtDWgCgbtKAAJHAbsFEkAVectu5TIGZy4qsEP8t5DYxiK96Ih/vTG4wYAHZ/fgjWSPxigBaRnI4gnqGXapxxmRwllrQchnNHxVxo0FzjRozKDO1+ZLSwt5TSa9YO5Q0kBrm+rb70TyXnE6sgBuAria4VPsPUi34viO+Nncism1D+RF6T+5qlRKTkRU5z+5qKVEUUqIpkghThRFOCkgjHgggQEUU0qHcgjTBRAViRHBBAjghSpjkhB2tGaVs+kotfO8ib7YcKLJ9IW2K1Miiox78S11TUcMM+hSZpF0bIWaPiNlpG0yNaSC+oqHUqN6xWi0Wm1SXrQydz6Obyia14rnJ+r4PR89ks2j3zvc40eHtjjANCMwenqpguZ9GbQyGZ8ZY5wklY8u3AVr3rTpd1stJLRfhDReewPJGAoCRkDTDoXNsLrZNNejnlvRHWVDsQajEcclcHVhslintznSNbJceQQ52LstnZ81XpLLLZ/B2CVwa8YFpbdIINKU2Li2a1TwCKRsMt0Bwa5sjnA3qVO+vxKtsdvttnsohs5ls8LKBrS80Dei8Kdf/uWWmxfB9IrPaLcLE90jbOPNVZhXaurrrH943tXCkt9lda4bVY7MyGVgawOaTWpwrUdlfk7vG2kPvn/nP+Kz1v4bG/XWT7xvajXWP7xvasPjXSH3z/zn/FHjXSH3r/zn/FOtTY3a6x/eN7Ua6yfeN7Vg8a6Q+9f+c/4p+NdIffP/ADn/ABTrTY3a6yfeN7Ua6yfeN7Vg8a6Q+9f+c/4p+NdIfev/ADn/ABTrTY3a6x/eN7Ua6yfeN7Vg8a6Qr55/5z/in41t/wB8/wDOf8U61djdrrJ943tRrrJ943tWHxrb/vn/AJz/AIo8a6Q++f8AnP8AinWmxu11k+8b2pttFkH7xvauf420h98/85/xT8a6Q++f+c/4p1psdNtssg/et7VTbJrLMzCRtenNYfGukPvn/nP+KfjW3/fP/Of8VOlNjbM42uystsZvT2ekc1PtDY73FaY3CaIOGNQuO/SduewsfI5zXChaZnkEdqUNvtELbrI4QOklOlLyjr0oVORgkiIXHOkrUf3cPtQ3SlrA5EPtTpU1ugaZdFSwEfWWN99u+4cwOuhV1ntcJiaHuoRwXIFutTZjLE1kchFCWOcDTcp+NtI08+/816dKvaOo6azH7XsUC6zH7XsXOGltI/fv/Nen420j98/816vSmxvvWbnexF6zc4Ln+NtI/fP/ADXo8baR+/f+a5OtTY6F6zc72ILrNzvYsHjbSP37/wA1yXjbSP37/wA1ydabHQvWbnexMPsw+17Fz/G2kfvn/muS8baR+/f+a5OtNjrNnsw+37Fnt9ojewNjJd0BYRpbSJ/fv/NcjxtpH79/5r06VdjpW9n/AJCCyg1Flhaw+lSpPtVsuDaList1pZK6Qsjc92bnOcSVJ+kbU/NkPtUnCzIXk0TnEqiOPWztbsHlFUOtNod9mP2pMntDGvAbHV+FccF1kxitMstXSTjD93Hw3nq9y5bBrJTJTyG+Sz4/PFaLa/BkLCKjyAR/yPs9iV0NF1owGCpED7EqdimVE5qqiRVAaSQAMSnRaoIjGA9zMTlXYgcUYjYKOFdpHcp4GlAniKilOlVvBkq0GjRmd/BRCLb7iCPJBoRvKCNZLq/ssoXcTmB3HrCmSG33OrQEk0zThYGMF8hpcauNNpQSdRrbxyAJKpa10pD3igHJbuUpzes1d4B9qsVGaUfWybPq8D2qu2jGH1TO5XSj62T1fxVdtHmfVM7lBloiQeRD6T+5qaJORD6T+5qKVEUToiiCNEACilTBFEEeyqSnTBIBVUQ1FFKiQQRIQpUQgy2WER2p9HlkrvKN4VrXE4ZnGu33La6WSyETvkADCD5EeZ66qTo3vmMv1QqKFt11Oml7NRtMjzq4XsjuyEtBAzwrjvy4KIrtlv8AG1+4Pr5cXmlAB1dQWGwR2mKQzz6wsYBUOJqW7xw29S32ImGAujZCS8+UwsJI7Ke/qV0U84NCI5CKMBc0m60bOUgidLttUcdhieWxsJLCGAgk796UkUjoy2SRoacMGUJ6yVmsrw63F0EMbQHEVLaAmnD56Ml0SZXODnMhFNl0kd6eisOjrLBQuuuBacHCo217qLoUj5rvnqVFhgNiifHEIS1zy/ymHb/MtGtl5ln/AAO/qRKVI+a756kUj5rvnqT1kvNs/wCW7+pGtl5tn/A7+pEKkfNd89SCI+a756k9ZJsbZ/y3f1I1svNs/wCW7+pAqR813z1IpHzXfPUnrJOZB+W7+pGtlrybP+W7+pFKkfNd89SKR7Wu+epPWyc2z/lu/qQJZR9iz/lu/qRCpHndd89SKR15LvnqT1snNs/5bv6ka2XmQflu/qQKkfNd89SKR813z1J6yTmWf8t39SNZJsbZ/wADv6kCpHzXfPUgiPmu+epPWy82z/lu/qRrZeZZ/wAt39SBUj5rvnqTpHud89SNZLzbP+W7+pGtl2ss/wCW7+pAqR813z1IpHzXfPUnrZeZZ/wO/qRrJebZ/wAt39SBUjryXfPUgCPmu+epPWS82z/lu/qRrZOZZ/y3f1IFSPmu+epFI+a756k9bLzbP+B39SNbLzbP+W7+pAqR813z1IpHzXfPUnrZOZZ/y3f1I1kvNs/5bv6kCpHzXfPUikfNd89Setl2Ns/5bv6ka2Tm2f8ALd/UgKR05LvnqS+r5rvnqT1suxkH5bv6ka2Xm2f8t39SBUj5rvnqRSPmu+epMSSc2z/lu/qRrZebZ/y3f1IFSPmu+epAEfNd89Setl5ln/Ld/UpxPkc6jmQUoTgxw2ekghRtTcBAwzRRb2sjNPqWcqm1Do4tUTqWVpXas9hy4W3nulIw5LRw+e5TKtcAMgANwVbgtKrRRSOClDFrX0yAzKocEYJDng0GQ3rTQtpQ0OfFMcmhIwyAUK+VcZUnbtooiLnFzixmQ5Tt3AcVKgDaDIBRYHyU1btXHsc3Euxzr8O1D6xEX33g40Bdn0cUClpiHUoZMRtwNcOsAdasjaXPD5Mxk3mqs0MrxdxYc651ePh7Vobyh0oM7/2RvQO9W7FU/wDY2+iFcqM8o+tk9X8VXbhjFh+6Z3K2XzslPu/iqrdnEP8AaZ3KKzFEgqyH0n9zU0pR5EPpP7moppUT6UHoQLqQQnRFEEQMUUTwRRAqb0UTojYqI0QmhAxK7h2JGd+Bw35KIIoh1F1yPP2qLrTIMqdiPCpuHYq3BKivWJ2qbLTK0UbdANTltKl4XNTMdiqptRTer1h2qw2ubeOxAtcu8dirpigtTrP4dqt8MlzqOxHhc3DsVV1BATrP4dqt8Lmzq3sR4XNvHYqgE7qdYbUjbZg8CooeCl4XNvHYs7h9a0Ky6syRbas8Lm2EdiPC5qZt7FWWVRdNVrrE2rPC5iMKdiYtU1dnYqwKbEBTJ/Dau8Il3jsS8IlG0digClVMi7VnhMtdnYn4TLvHYqSknWJtaBaJMMR2INok2EKgKQFU6w7VZ4TJvHYmLTJtI7FAMJGWKsjs7nbFMi7UJbVKyJzgRUcFdZZZJYg5wqTXvSt1m1dikccMu9aNGRk2KN1M695XO2a35xYyJz8hRS8HcFc0OaclZWuazaMmqKNWFoJHBRLmobVOr+aouDcrbwUTTeqm1C43cUXWbkyRvUSRRMNpkM3e1RN3d7VFzmhQc/DAq4bU6jcpRO8s+ie5ZyTvUoK6w1P2T3JibXREmApnfVMMz5CWuOAjrkpgYf8A2Kiynyz6pcq6cQ5Vu4K16rIqaDattExpe4NaKkrUwNa1ou5FKGO628DV2N6m7cm5zroFBXciGcSaYG6XYcAoFrQNUDi+td9Np93XwUom3WvxqSx1TvwKReWvILXXsmtJz214Z+xBa8hkbTQkUoANpxwWWd+rfrJfKJY4ADZkAB1lbZRdYW7Gvp+pYbfkOj/s1CJNxmtHAt/UtAzHSs7fPWj0m/qWhvKHSqM7v2NvQO9Xqh37G3oHer0GeTzsnq/ioW7OL1TO5TkP1snq/ioW7OH1TO5RWZKTkQ+k/uamlJyIfTf3NRTSTRsQCKpUTQBSQhAIzQhAkIQgpSNVKgRTFd3mQKKKdNiKKiFMUXc1Om9FERCmGBTopUCLuKCNEqKdEUQRohSoiiCl3nwrMVBzf8w3oVtFmNVFFPYp3ahINwWkRoiinRACCFE6KVEXVBGnFFKqd0oDeOCBAK1sba5pNA3q+IbsVm0ShaAcSVthucSq4mNOavaxoGC52txm01c8Vy3c8O8KzRBYNGxVzx7yqNMimjpaHd3hPRlfAI6ce8rGNb4dA3EiGrOdZuSLnjMK4mrXsByAVL43HJGtKNbsqr5RXqnI1Lq4qwvxzT1g2lUUmIqDmEbVoLmnaoG5vV1GZzSoG8Ni0OpXeoHJVFBcdylC86w+i7uTcDuREPLPou7lRuaTd/8AsVVk5TvVK1ow/wDsPvVNkpfd6pca68TcpwxkEPIGeFUMaC4Xq0U3FoaDWu3PNaU3EtqRVw2ALPLJIHXIzR+bn53RuC0NGBJzp2LM0hwL875vVpTDZ7KKwWQPcC5sj3PcWOALsSfJO3q9qlDHq3yg4m+cVGCS65zQPOMc3owJ9ylBySSanDuCX2NU+TvWe9y59u+z0f8AZq6E2TvWe9y59uyb0f8AZqhE2+etPpN/UtDcx0rO3ztp9Jv6le3lDpQUO/Y2+iO9XKl37G30R3q5UUS+dk9X8VC3ZxeqZ3KUnnZPV/FRt2cXqmdyisyUvIi9N/c1PuRJyIfSf3NRRtojahGeSAGSEIQGQSPQmhAkIzQgSE+CEF/gwyu1T8GFMvapi0HBS19c1va4eFJsoVZs9Nq1tLHbVLVtORTaY55iIOCWrO5bzDuUdURsV7JjCWFK70rcYnbkjBXYr2MYqIothsh3Kp0Lm7FdTFIbjigBWFrglQoMzh/mWjgrqVVZH+bb0K8YbFItQuouqeaexVFd2maKKdEUQQogjirLqLqCumxBVxaEXQmimvsU2OoaKdzsRc3KaJtkKvjkKzioUg4hZsU9Kmuj5Md3eFbopxFgj6+8rFb3E2KQHh3qzR0hbZGAbz3lZxvfDqX3b0nGuZWXXuUXTOU6pq5wGxVuadihrTtRrOlaxCNRio1KnfUS4FURvoMmxM4qNFcQX6pF6dEXUEb2FVKIm+fRPcUrqnEPKPonuRGtuX86osQrKRUD6oYrSB5P85WaxeePqlxrtxaAaAgjAZKmV7rocygdeIFaG7nU02/3Vl4F5LnYimFCa1VDuVi0UbWh24uNe4LcVY0y+DSUcQ8NIa8UGPzRV1wpRTa11x72mgADSNuJ/wDagG1r0laiiHlt6H/ocroOSeruCg0Ue0cH/ocpWfknq7gs32jVPk/1nvcsFuyb0f8AZq3zcl/rPe5YLd9no/7NUImPPWj0m/qV45Q6VQD9baPSb+pXN5Q6UFLv2NvohWql37I30Qr1Rnl87J6v4qNuzhH+0zuUpPOyer+Kjbs4vVM7lFZjtSk5ENR9p/c1NEnIh3Xn9zUUIQhAIohCAQhFUAehJMpIAZoQhBbdQWnCis2JUXR58JtQpiSgzUaJ4oLGzFWNlJWau5GsIUsVta9SBWDwiibbWQs4OkKKbQ05hYI7aNquFsadqzZV1ofBG7cs8lkbsog2ptM1W62N2KzRikhppJjRzarRqDuWd9oB0ix+5pC0m0jitS0qJgCg6Kin4QEtcCVdZVllEXVbfBQKFXTFQai6rSE7qaKg2id1TwCCRtCaI3eKLoUrwReG5QAYFIMCgZG/JRrm/JQU6SZdsUhHDvRo9tbIw7695S0lIHWJ4B3d6ej3jwNg4nvKn61/8r7u9F1O8ExQqogWpXVdRO6mopuou8FfdRd3pqqLqLqvLUXE0UXdyLquucEXE1FN1SjbifRPcrLpTYzE05p7kVcB5P8AOVksRAkeTkIQfat13yf5ysNjNJHYVrEBh0rjXTi0xMBIjcLxcQHVOGOf9vkLFG97muvk5+SNw/8AdVtsuFo/nHuWWIChO8nvXWKk0HVu6B3qWwUR+7f1d4S2KqB5xvQ79DlKDI9XcFBp+taBud+hynByT1dwWb7Rqnyf6z3uXPtv2ej/ALNW+fkv9Z73LBbfs9H/AGaoRZjrrR6Tf1K9vKCz/vrT6Tf1K9vKHSgod+yN9EK4Kl37I30R3q4qiiTzsnq/io23OH1LO5Sl8685fVYe1RtucVPumdyisyJORDTnP7moSk5EPpv7mopoQEZoBCEIBGxJOiASTSKAPFCD0IQWBslFJrXDNXlrecmLlOUFtwVBpQWOVt5g+0E7zD9odqDK6NyiYXfJWzyd6dGpoweDvTFnkOQW+gScwHam0YhZZh9gqXg83MIWu47nJgEfaKm0Y9Q8ZhIwlbDQZlF6MbUHKfGfC2txyV+pfuVj5GeMmG8KXD71p1sXOCbVrFqn8UxE4b1sLo3ZOCYub01GXUy813YmIpdxC2DEUDj2p3NvvTRmbG/aFOh3K4MCdxNGZzapGMrXcG5MNpsU0YtW7Yougecl0qncOxMOINRTsU1cc0WCdwqGOIQdH2gYlhC63hEuwgdSg58js3KdqZHDt8D47JIXDd3qzR8TjZGEDA17ytGmaeL5anHDvCloqZjdHxhxAzz6Srq/iOrcNiYY4bFr8Ii5zUG0Qj7TU2ozta7crWtNMQg2mHnhAtMB+2E0Su8EXUhaYeeFIWiDnhPIVxF1PXRH7Y7UzLFzx2qaYhdQWcFPWxc8dqA+M5OBTRUWncmxpBOGw9ytvM3oa5hrQjI9yaYmQbv8xXOsXnHeqHeuqaFmB2lcqxecf6od6w6Ros37SPTHuWePk9Z71fZT/mR6Y9yy1o3Dee9doLv3b+rvCg01qpN827oHehrSKqqhH50dD/0OVkHJPSO4JAAPbTc/9Dk4DgeruCzfaNU+T/We9ywW37PR72rfMCQ8AEnWbOl659sLXUuuDqDGhr9pqhFn7609Lf1K9oJNcgMSTkOlZ/KM84aQDUbK7SpOiL6a17n0xA2DoCAaAbMwODqXchmjWTO83G2Mb3eUfh7FGN0r5Q27RodQbyKZdvsCvdSPzjms4OOPZmgpLCGSOe4vcWmpKhbs4vVM7lZJIxzXhjw7yScj71Xbs4vVM7kVlRJyIfTf3NT2Ik5EPpP7mooRRCKoBCEIBGSEbcaoBIpoKBIRtQg0PjlOQKq8HnOANEeMZgMgpt0k4coUW8rny4Xj7AsVqpWgPWgWO0jNo7VYNIsIxCTrfTktU8seAyCZvKVrY3LI/SMoHkt9ij4zmH2fYmUdERuBTuFc3xpPzVMaUkOYTKOiGFRewhuCw+NHbApN0i54xwTKLHNcc1S+F7jgrW2tpzVjbXGNieRy3WeQ2xrAPKIqrzYbRndp1q11qYdJsfQ0ukLcy0scptWuWLHaGmtCVoZFPkWFdNjgck6gKdjGOGKWuOC1NZTNRktDWbVQbe0ZFPNWcbfTVd4J3eCxjSLaq6O1teplW8bPcXXeCd0pa4EYKLp6KIncKYZVZja3g4ZJttbjmFRpuVCi9jgMBUpNnJVgl3rI5OmY3iwyPOAFO8KGj9HSz2KN7ZGgGuBPErZp2RrtFzAU2d4Roia5o2EdP6irtXPDNLom0MFQ9p61R4stJ2dhXadaCU45TXJXtUyOK3RFpcaUp1rS3QM5by2D+ZdtnlBW3Fm86ZHnjoK0D7Te1SGgrTsc3tXf1aYYRtTvV6x5/wAS2obaoGiLTtBK9DR28pi+3JxCnenWPPeKbQcAConRtsZk1y9IXyj7blW+aSmLinemR53wK21oWnrV8NitDal42HuXW1hOaDQtOGxXvTGXVPaz+Yrm2PCR/qh3rvPAudq4Nk5b/VDvWZdai6zftI9YPcqI2At6z3qcErWTuc4kNjc0uNDQfNEouR1ld4J/u3dXeEbEfYd1d4SDgTSuKA/eN6H/AKHKLbwaLjRiMXONdmwJtNZG9Dv0OQ2Q3Q1kdXADEnDsUvsNwbK1rX+VdGJriTUqFqjDLOaNoCRTDPELTPHRhDHOa5r6BwNDTyvgsNpYGGoJJdiSTn5QUFwIbPaHGtARlicypslc57bsADTSt5xJ9lFX+9tHpN/Ur28odKCpzz4OHDAlvek2CNo5NSk79kb6IVyozvAEr6DDV/FFu/deqZ3Jyedf6v4pW7OL1TO5RWZKXkQ15z+5qe3FKTkw+k/uainmjMIQgEIQgEbMEIPSgEk0bECQiiEELqk3Dcs7bXzmdhVnhMZzBC6vdZvtoY6Ovlsqt9nbY3AYCvFctskZFQ4KJtMbMiSeCzeOuPL4eN9O/wCD2VwwY1I2Oz81q4HjOdldUAOJxVEtstMpJfK/HZWgU6X+uf8At69KbNZcrre1VOs9kGbW9q84J5mG8JHAjitLNJTgfWNa/pCdL/Uv+nv47JisgyaztUQbMzHVtK5rdJsyfZWnrVrbdYXCj7O9p4OU61i/Dzn43eE2cZQtUfC4AfMtWdlosbh9XET0uUJCCfJYGhMOPw8r7DrRCdJsfqwGhtKLWbdCMoQuU4f5xtRsV9xOsdJ8MvutvjMDkxBUy6QlfyQG9CpuKLyyMVeaK5HXj8XGE+R78XOUSFV4UyvJNEnWsDks7St464uopMe6PFpWU2p2xgHSq/CJa1wCYZrp+Fy7x2JeEyk5rn+Fybmq6O1Ndy2kJ1TpP42eFSAY0Tba3jYFU264VaQehSuLORnpx/i026XZQKt9qleKF1FENRcTIs48Z+M9sc/wd4LiQdnWp2GaRkDaOwBPeVG2j/LPxx/uixlos7akZnbxKfrOTu6cGki2msja4LYzSlnObLpXGAaciE7u5ZvCVL8XGvQst8NKtIUjpKMbAvO4jIlO+4LP1xzvw/yu+dKs3BROl4xuXCc5xzUTxT64fT/l3vHMfBRdptgyAK4zXFuQB6Qr47WG52eN3Up0jN+Hl+V0W6aLzQR4LVFaRMKloC5B0gKeTZ429Sr8OmrUADqU6E+Hl+vRNDNybmsumgXnhpK0DCo7FOPSVoc4gnYT7FPrq/VXelYNXlsPcvN2SusfTPVDZXauq3SDyyjmg4lq48UmqbNJh5MFRWtD2KSWOdmHdFbtRfAqcakDYe5NrqNw3nvXCEjxJrA436k3q4lduH6yNrgKXsaLvIZixhLmyGuFG4daiGi/eoLwqK8MFNrbsbxXd3hO6FUQj86P5/0OUocQekdwQMJG03P/AEOSgydXh3BZvtGufkv9b73rBbPs9H/Zq32jJ/rfe9YLZm3o97VCJ/vrR0t/Ur28odKp/fWj0m/qVreUOlBS79jb6IVqpd+yN9EK4KimTzsnq/ilbs4fVM7iiTzr/V/FFuzh9UzuUVmSkwZD6b+5qaUnIh9J/c1FNCEBABHShHFAdaEIogNiMQkmUC2oRRCDnOdG3EurTcKpNkiJpU9YXW8HsoOLvYgQWQfa9i69o9nfi5ZcwDF46lDXR5XXn+VdbU2SvL9ibYLITQPA6k7Q78XIEzK4hw43VaxrHiocO2i6ng1l547EvB7LteOxO8O/Fz9QdgFOlMQOOQqt+psnP9iBZ7KcnexTsd+P9YPB381VyBrOU4V4Yrq+D2cjlnHgomzWbefwp2O/FxXWhrcWskJ4BSZpGRmUchG40XXMFk5/sRqLGM3/APFXtP4vfi57LcHTMlc0imFCtPjKKhq0+1DobP4a1od5FNy0eDWXnexZ2MTlxYnaRDneQ66PRKolnY81e8k+iV1PBrLz/Yjway8/2K9o134uM6dg+y93QEhaWkYxyN6l2xZbMcnV6GpmyWYZk/hV7xe/FxhLFtLh0tKkHR7HexdXway8/wD4p+DWbnf8U7w78XLbcON9vap6quRHauj4LZed/wAUeC2bnV6lO8TvxYGwvGIqOgpkSOHLJpxW82Szc4/hR4LZud/xTtDvxc+49o5VOtVulu1rL2Yrp+C2bnHsT8EstOX/AMU7Q78XHdI1zTRxJ4gqULQWcoZnbxW63wWdlle6N1XClMOKLFBZ3WZpe6jiTXDiVO03We07aythc7kmvQVdG2dh8mq2NslmORJ/lTFkgGIJH8qveNd+KlkrwPKir0Jmc/c+1XGzQ893Yo+CWfnexZ2HfiqdPIRVsY68VW+eXc0LT4JZ8q/8UeCWfnH8Kuw78WJ00oPlSAdYQLRIThI09BC6Hi+G5explWisbouBzbzX13i7knfid+LC2WYDFgcpa+QcqIU6V0fEzByXVbvABVMujoGOoZKu6Ap2407cVDJ2OHId1KcUrS4+Q7knuR4FZwcH/wDFTis8QJo93JOzgpbEvLi1h7bvJPLK54AMUwOI1I710REwNweeWdi5481L6od65/rz87rCIo+YF0IPNCmxefdpOTXSsZCCInFtSdy7tlfes7HGlXCq66xWj927q7wlsQPNv6u9JVDb5xvQ79Dkocj0juCGn6xvQ/8AQ5EOTuruCzfY12jkyet971z7Xm352tW+0ZP9b73rBbM29H/YKJFh89aPSb+pWt5Q6VUfPWjpb+pXN5Q6UFDv2NvohXKl37I30QrVRS/zz/V/FFuzh9UzuRIfrX+rRbv3XqmdyisyJORD6T+5qEpeRD6T+5qKeCEIQCEIQCEfNUBAI2IQgRzQgoQU1psTDhWt1dIaM/3B2J+LT94PwrXaM+WFkjHYPjb00QY4ScHU6lu8WH7wfh/ugaM/3B2J2htY/q2jAtPS1R1tDg1tfRW/xb/uf8UvFh+8H4U2G1z3SEjEDqCQmDRS4D0ronRh+8H4f7qPion96Pw/3TtDa5xnJyAHQkZ3HMldE6JJ/ej8P90vE9f33/FO0Ty52sYeVQJ3o6ZroeJh97X+VHiZp/e/8Ve0N5OZeaLS07KLRrI1J2jQNIMh1hxaXVotQ0QK4zH8KnaL5YzIxLWt3LcNENH753Yn4obslPYnaHlz9a3clrmg5LpeKm/eexHipmx/sTtDyxwzxVpdpXer9bHsLR1KzxS37wjqTGix96exS2LtZ3SMpg5qQkZXHFaxo1v3nsT8XN5/sU2G1mEsfN9qleYchRaPF45//FWMspYKB+HopsNrJ5IHJr1qLgzmHtW51mvZuH4VHwMc72KabXK0gxosj3Cgyw607Cz/ACrDVtanpzK06Wswj0fI69WlNnEJ6Msl+wxuv0rXZxKabULtNydMarS+xta0uc806FVqIvvHD+VU8ojLGiVWhWCzxuIGtdU/6VYdHNP7w9iHlQ3E4O9qtbE0nynU3VqpeL2feOWuzNs9kjc6e8WtxJJAopb/ABZpWeKJvLvng0H4LVK240Pdee44AkeUOtYn6d0ZFLV9shA2AyBRk+lv0fZW9bLE0tzN9te9c7rcsdGKzuDxKy8921xBJ7FntljMkt8FsbduF32VWqPSME8LJGB0jHgOaQRQg5FVSWsNcPJDmuNKFgw60m6WxgdZLpPkl4ORGCQgayt4OBodo3LfJLG8UMDTxy7llEDS5xBIqDh1LWsVK6A3DnHNctvmpT/tDvXXMFG8o8onJcgebl9SO9SJHBi0fPrLWfJpK8luPFdyzMc2zxg5tFCsZexvLLRXeVvgd9WKFdotWjzb+rvCiDv3qVaxv6u8IqFUJnLb0P8A0OSh+11dwTbTWNoNj/0OShyd0juCzfY12jJ/rfe9YLZm3o/7NW+0ZSet971z7Xm352tUSLT560dLf1K1nKHSqnedtFOc39Stbyh0oKXfsjfRCtCpd+yN9EK5UUyYSv8AV/FFu/depZ3Ik86/1aLdnF6pncorMlJyIvTf3NTRJiyH0n9zUUcEIQehAI2o6EIBCN6EBtwRsR7EFAt6EIQapppmxxObM4FzanAb6buCJ55WNiLZjVzKnL4cFTbYrtisjhgS016zUd5RpCK7ZbI4E1MePf7yrJPDG1daZ5Wau7M7ymBxwG3qStVoljcy7M6jmNccBmepV6QibHFZTjUxivs+KlpKJsYgzqYm17Akk8FtStU0zJWhkxoWNdkNuO5FpmmZLSOY3aA5DaK7ktJRtifFSo+raOwI0m0RTNpncHsFEkngtqVqmmZaC2OZxaKGlB07k7TPLDaXMbKXMac8PgoaUaI7UGtwq0fD3I0pHct1xmAfT4JJPBtTtE8sVpfGJSWNdTZ8EpZ5Y7W6PWuLQ6mQ+CWkmU0kWNAAe4d6jbY6aVuNwD3j2lJIbUnWiVtt1RmNy/dyG+m5IWmXw8QmY3NZcyG+m5RtEP8A5gNB8l0gr15pOs//AJtrRyTK1x9hKZDarZK52mWB0ppeMYOGWI3K+G0yvtgjM5ul93IfBZ22f/z8bAfJEt73qVnsxbppoBowSFwHtTwW1bZrVLJaxG6Zxa4kZDq2J2O1STWoRumN11dg3V3KqyWW5pkNxuB7iOihIRo+yhmlrpxY0vw6AVbIm1dY7RLNPdfM66Q45DYK7kWWeWSW6+Z1LpOQ2Cu5Q0fZwNIlrhVrb4oeghT0fCPDnNdi1rX/AAUsnlZaLLPM97g+Y4NJyGzqUrNNM/WX53eSwuGA2dSho6Gtqe15wDHA93vRo6APmka81AjI93vSyeSW+ErPNM9s16Z3ksLhgM+xEM0r45b05q1l4YDf0cUaPgrr7xB+rPeEWCAuE96h+roOmo+CXPJLfAhmmdHKTMatbUYDfTdxTilmdDK4zG80AjAb6bkrDFfjtIdzMO3+ydjjvwWiuNGint+CXCWnHJMbPK4zOvNLaYDGvUhkkxs8jzMbzS0DAbergnZWB9mtBONACPb8EWeIOsdoJ3tpwzU8G1mtz3v0ZMXylxDmimGNergnYZJG6NDmylpa8gDDKp4JTxgaItLjmHtp89aejrOyTRLyTT6zPdQn4p41duK9MTSj6P22QTuviN4qKA8kncvj0OmNKPla3xjaccPOFfYNLWZg+jOkDWpbG8g/y/3XxewwufNeGTMSVP104eY9FYLTpiC0MmZpWW+3AXquGI3ErrM0np1xuv049pdXARNBWHRoi8Lh8I81rWX/AEaivsXR+kmhLYNKz2mMNfZZH3ontcLoach1DuXp+Tjw43Md84z8XsOl5WHWactWw4NaM+pdy23rV/hrNaLRaXPkforWOxb5TjGDj2lcuzCkYBx8lneq57W0/wCH7ISw1Zo/PYfIXDnxk9J8vGccyPnh+jds8AstqaL3hDmgNGJAcC4HsC0O+iVqbpGazOkAZFDrdZQ0dhWg4r1kWmrHHouzTEsY2cxsDGGtw3Dh0Aii0z6Qs7rXa7E131rbMXk7ORl7VOvFw7V7b6EReEfRywvndK76hoAbd6NvQtr7OQ4BzpHUeG5D5qvPaDBb9GdFOb9wAaE711LQy5FA5pILmbz0+9STyzb4dCKxOkvVtLmUoKENz2qkxSB7qTuNG5UGdOhY7ewtbCQ51SwVqczQYqdoYY5IyCfM44nO6pIWtz2yAYPJFa5Dd0LlAfVy+qHeunam3Syh3Vx4LnwNvawUvfVZVpXFZhHCtrNbaLtASAGtJ2fNV2LK0ss7GkirRRVzWVjnl0ZLJQ3Bjs/7q6ztcyNrJPONHlDI5bl1ntVo83J0DvS2JjzcnQO9LILSGzzja7nfoclDt6u4JsH1reh36HJRfa6R3BZvsarRk/1vvesFs+zXd72rfaMpPW+96w2vNvR72qJFjvPWjpb+pWs5Q6VU7z1o6W/qVreUMNqCh37I30QrVUf2RvohXBUUv86/1fxRbs4vVM7kn+ef6v4p27OL1TO5RWZKTkQ+m/uamiTkRek/uaihFMEIQL3ITQgOpCEU4ID3oCeW9JAqITQg02yK0OstmjbG511uNBWiLdFO+GzMbG511gBoF2dREMbz+0fBDYIXCoc8jpHwWPsX6642kIp3ss7WxOdcjANBXGgqjSUU8hhDY3ODYwCQK40x7l2vB4uc/tHwR4PFzn9o+CfYfXXF0nFPLJGGxOcGsAJDdqNJxTy2ht2JzhdAqBUBdrwePnP7R8FRaRHG5rGvdfcCdhwVnNLwzy5mk455LZVsTi2gAIFQjSMdol0jejicW1FDTAKcliie4ue+RxO9yhJDFE2sbTUDaVrWcgtsc8mk77InXbwo6mHanaI5pNKB4jddD2+Vdw7VzxPaG8l7qcHK6O3TjN5PSrlXq1yRTv0oJNW66JB5VMKVQ2O0eNBJq3BmsBrTCgVui7Wy1SGKarX7CCKFdMWeLnP7R8Fi8s8VZw1wW606ejLmkUdXLYFfA20HSIe6NwYHHEjCivkhZ47jbV1NWTmF0PB4uc/tHwU7xelrj2Zk/jEPfG8NBcakUBwKViZONIGR8TwPKxIoNq7Pg8XOf2j4I8Hi5z+0fBO8PrrjWBloFudJJG4Ah1SRStU9HMnbanSPic2rXYkZ1XY8Hi5z+0fBLURD7T+0fBO8PrrkaPZO2eR743Nqw0qKVJKNHxzskle6NzasNKjbULr6iLnP7R8EaiLnP7R8E7n11yLBHNGJyY3NrGQ2opU1HwRYI5o45y6JwJZgCMyux4PHzn9o+CPB4uc/tHwTuT4649jjnjgtFY3AuaKAjNFljmZZrTWNwc4AAEYnNdjweLnP7R8EjZ4uc7tHwTufXXJszJmWS0DVvBdQAEYnOveizsmZYZwY3guIoCMePeut4PHzn9o+Cfg8fOf2j4J3h9dcG0NlZoe0CRrm1c3BwUrAyXxQWtaTekNABsqt2nIWM0XMWlxIpSvSFLQ8MZ0bCXOcK12jeU7fp0vpydMMlZ9GLe1zCCWSE1GQur44ykOphBxdSR/ZgOzvX3zSNgitej7RZmylpmjdHUkGlRSq8J//ABa0Or42x33E7frfGdXDgtNnbQCOO6CKlzsSujDLZi0EWgBoJ8k5iq7Wg/8AD2DRuk4rVPbGWqNlQY3RihqKLHbdGwD6anRsRZDDaA0OLIxVrbt4gYUBNM16L8+/jp2xBlusjG01jKCgqTjgcVGzQR2vQENm8psctmazHMAsAVundHWT6OyF0YlfBrWGho4nA1xpwWmjjTyaCmAAwWLe3lnny7PEW36Ky2a0udFFJLZIvKDnP2UqcFgl0PLHM4m413GXEfIX0a0wufo21uIIa2F5PZ/dfPdLgHStqwcQH7BVc7kc8t/X0bRGl7DBoPR9nmtUIkihDXNvjA1XSk07otzYW+G2d1GgUD9u5fHbg5sn4Urg5sn4U7HR9ztTXPMY1T3tEbcWiuxO0NkfK0CNxAizA20Xnv8ADTS79KWOSxWpst+yNbSUnlNJNAa7RReyEEQrRz8jtHwU7YnSs9qbI5zaNJAIyCx2AVkeDiDCV13xNDMCcydi5Fh84/1KkupmCmsvsfGXtDuU44moGXEY9oxVJDgC1wEjATRr9grhQ7NvZmtTeQfTPcFXGBdqcPKPeuyK43A3233F1MY5MHVqDyu3NRvCt1wLH81+BPRvWnwdr4X1aHOFAzOgr3YrPdfS5QSsOTHmvYdvsU9BsFJQDgQH/ociKovYbu4Is9wyC7I5t0OGrfsN0igOzPJMtkYKA3TTFpxHT7M00abRyX+t971htWbej3haXyUibrTi43i6m2p9mJWa00N0tc1wpsNdo7FCLHedtHS39Stbyh0qp3nbR0t/UrWcodKCk/srac0KxVH9kb6IVyCh/nn+rUrdnF6pnck/zr/Vp27916pncgzd6Ug8iH0n9zU0SciL0n9zUUbao24oQOKBdKE6IQCRCaKIApJ0QgSEbUINWktPWVljeHF7HSMIbQY5ZqOjNMwxWaCO0PufVghzjmskkWsIrY3Cm4gqEoYC1klkv7ReKmT032r0lntUVoYHxPDmnIjarQ5cCyTTQ3blmDWDJrT89yNJaStDYQ1kZhLvtVx6ljr5yNzl/XddKxgJe4NG8rja8zaSLwagggcAuUy0yOb5bnPO8rTYtZ4QHObRtNq6TjjHLlrqOeqJquYehDpGkqLpGgeUTToqpjm45keBnip2YksLnU4JCNskjg14A+divIZHEGNOA9q6NrNEvu6RiNaCp7ivTXwvJ2N5jtcb2tvEHAb12vGEv8KfxLlzm1vjZE3u/wDNRkV82Vvv4LiutE5tzZ/BsA27S8tHjGb+FP4lixZyjpX8EVJXN8Yzfwp/EjxhN/Cn8SdV7R0qoqN65njCb+FP4keMJq/sx/EnU7R06hBcuZ4fN/DH8QS8Pm/hj+JOp2jqF6ZdVcsW+b+GP4keHzfwx/EnU7R06ovLm+HzY/5Y/iS8Pm/hj+JMO0dO8nexXL8Pm/hT+II8Pl/hT+IJ1O0Xacde0ZN1d4WWzylthihJu3Qa48So2y0TWmzPi8HLL228uaxz/CDA+AFzW3jit8ZJ7Y5Xb4bdIWxtisj5yHSXKeQzEuqV56X6UWp5e1tgeGEYE1r3ZrrWIm1Wdsos+dcjxV+pP8P7VvWXkRpK03a6i09Gsd8FA2yYTa4WWa+RS9V1e2i9jqXfw3tRqXfw5/Ep/wCq8l4e990WizWl7agubeJPtFF3HaeilsjibPNG5zT5N3yh7lKa1PjlLRZmOAOBvFQ8Nk/hWfiKqI6NjGlrJLfktMLa3C2WnlYL579IItTpC3xtcXBlpug9F5fRBbXZvszGg5YnFfP/AKRtI0jbwRQi05buUs8/SxnhsMEdnjlt1okjMwvMZGKm7WlTVUaQsZs2rkjl1sEwJY/LLMEbwtZNnt9ngEk7YJoWCNwfk4DIg9Cr0nNCbPZ7JZ3mRkJc5z6UvOdStOFAFmyY34e2/wAHjQ26pxuM/U5fRw7PoXzD/C2Z8HhZZEZKsbtptcvf2e1TzSiNtmNXYDyhms4bMx03HyMN5XJsXnH+pK6YitZb+zUAfd5Y3lvesRsdosscssjQ1rYwHEuGFSR3hSWOfLyrbyP5z3BVRSAVaTU1OG0Z/PUpROvRVp9on2BQuktBaaEE4jPNd2GyPzbvSb71S5reArsO1Fnc4RvaQKAgl9aCvz3daYJORLd43qwQbZmyh+sr5EZI7BShzpwVdJYnOYx2ua0kXCKO6ht6QtkXIm9W5VTsvPeCA4Xsj7lP0VMljmFAbrhhdcq7REI2EltDhjvxCk+MSHy6vd00eM9u3r3bFFhljaQ0iePMtIxHS3rzCYpv8/NgSKjAdKsjex7hckAxxDvJI7fdVRY+GZxe11xzswckSwA4PbntURA/srfRVgQRdYA0A0FKHIqLZYzg6sTv9WI7Qgg/zr/QTtucXqmdyT6CV2IP1f2SDv3KVt/deqZ3IrMlIPIh4uf3NTQZLgAfFrGgkihoQTnTsQCSk18EnJl1Z3SCntH9lJ8UjBeLat5wxHaEFaE0kAhNCBIQjigMkJIQepDguZa4RNpBjaUBxK6QPUsMThLpInY1udFw4u9dBtGgAZLz/wBLf/1+v3Lvj5wXD+lrQYIHAZOIPsV4f8i+nAhlMVSBmr22vHEGqyDEbUAFelyxvZa27SlLaWOje0HGmwrDjXJRaDfrRDEwSHAqwuJVQVm5FbdCCulIBlie5ewDQvH6Fe2K3skf9kE+xetsr3SQtdICC4VXD5fbfD+JUxTAFE61yy6FEiua5N4eG9KoORKGhh2DsUrjT9lDEadKVFK6AcAi70ppiN1BAUi1K6UAhAA2p4IAY5oonglUBAJE4oz6E6Dcgg4b6ris/wD9TaRusfvC7pC4bcPpVaq/wfvC1Eqz6I//ANDB0u/UV2FyPoiK6Cg6XfqK69ApfZPQCMkqJGgxKiuTYIIpNJ24SRNdRwoCF0fA7NXzDPwrBYpLukLa67m5oW7Xnmrd9syPNfTOJkLrMYmhlc7optC+c/TEf+d0r/8AMd719H+mbr/gxpTEj2hfOvpdQ6b0oQM7Yfer+RGdrLNo+y2fWWZlommjErnSVo0HIAdCo0rZoBBZ7ZZozGycuY6OtQ1zaVpwo4K6x2mO0QMhtVllm1IusfFmG50Kz6TtZtLo4mRamGAEMYTjjiSeJWrmOcl17v8AwbFHW70GfqcvpC+b/wCDwxt3oM/U5fR6LlfbtPRnZjks8zNax0bxea4UIO0K8jBVnPJQx52RkmjZwx1XQuPkOOzgfniFoYfJFCcakbiKrq2uBloiLJGVBzC8+RJo6YRS1dC41a7d/feNq7ceW+K58uOeY6UYDopAdpaDTrWZpMZY08lu2mLfns6MStMDg6FxBBBc3LJVEZYGu8CtF0c1tmeXMkNKjVOxTefrX+kVTBD5TzWgYxxpsOFPeU75vuri68QWjOozpv8AnrQSIa4UOKQFHVdiQDQ7ckNpiW7doTOfUe4rQpnZG6V4MbgRUl7M8zs25KLXzQtJa4TRbSBWnSNim6ptTqVGGzpchwo6pqx2x7cFnBKOWKYC6bju0JSRkcpuB27Cq5I2ONZW3ScpYxgekfBREk1nbewkiP2hiOsbOgoHqmsDi0EVClbP3Xqmdyk2SKZpAOrcR0hK3Mc3Vml5oY1t4ZVAUGVHSEIRUHRtdmEmtkhN6GRzDwNFNCBeFOB/zEDX/wCpvkn2YexTa+zyciYsPNlFPaFEiqg6JrtiC98MsYvFhLdjhiO0KuuGCqY2WB1YZHM6DRWC1n/9iBr/APU3yT7MEQ0KTHWaWmrmLHc2QU9qckMrBUtJbzhiO1BXtQkaFCK7lqdPi1rHFmym1VWGGZswfcIG0uCvc55oxocSCKmlK9akXasVe5oAzJFFx3xjv1/WgmhvAXnU4LFpeOW0QiIWcSsOJN6hae1UnTFm1pY0OkNaVY2vuWwvvDAYdFFMsq+/Dz50K+mLhF6bge5US6KnYTcLJBwNO9ehdHezJUBACeUt96nSPMPss7OXE8caKk12Bet8Hqc0pLEyQGrGvdsvNqFr7EvB5Wm5WMY55o1pK7Xid0sl98cbK54nuXQslghs4BIDnDKuQ6lb8kjM42sGhtGFh11oAxyau62uYyUL4pgFEvJywXG28r5dJMW3gMqVKi5+VFX5ThjU+xSDT/6UVIHYphygBTYnWigneO5K8VEu6VEuPFMFl881F87iqrzt6YJTBZe3oqqqkZ1RUq4LLyMa4qutNid48UFlelF5QvFF47lA3OXnnEn6T2oDEmy0HsXec5cEEf8A5TO6hxhA7lvilbtAxSWLR7LPIQS0nLiV0NaVmhPk5KdeCi4u1pS1h2hVVT6kwxXEyMSvcG0LzUq4MbxVTOUcFbVB5/6XxVghkbyWOoeNafBfO/plGWab0iDXyrQHj+YE+9fSfpXjYmBoJJkbgF4z6ZaLtFq0q59ns0kjJGMcXMGFQCPgtfjNcG0yzWWxWRlkcWRviDy5uF5xJrU8MlXpWstisdolFJ332uO1zRShPaR1LdZtH6Vs8ZjZZJnMrW69gIBVVp0RpK0yayay2hxpQeSMBuWrZiPUf4SEtdbfQZ3uX0QPK8F/htYbRYpLWLRZ5ImlrQ0vGeJXtwVzrUnhoDsEVFFU1ykCophyz2yBloicx4q0+zirSTVCDzrXSaPndDMXGN2LSDgcc6b1rY9rwD1imRWy22VlpiLXg0zBGYO9cQayxTGGYEtzBG3iF248tceXDHXgPky+rcqLQ3697h5JDqg/Pep2SS+2WmP1TjUZbESH61/pFbc1TJMQHeS6uZyO6vx7s1beqaEEOocOoqp7KgDGg3ZjoUWukbRrQCDUA0w403Iqw/tbvnaVdhtCocKWhzzg3KvWVarArlDVmG8b1AC668wmJ/sPzxRG4694LCBgb16oPVsVhAOYqqM74GOcQ5pgkpWreSerYoS66L6qXIgOqMirpAWtc0ZXHU4YKNu5Ufq29yzRnpgptY0sDnSNYXEgB22lNuzNVpTAOjiByvO7mqCx8b43APaRUVG4qCjG+aAUjdeYcSxwq09Sm2WGTB1YHnfi0+8e1AupCk+N7KFzfJOThiD1qCBpEA7PYmhBU6FrtmKizXQGsMjmngVckgBbScLTA1+9zfJKEi0HMIQdLSBtrg19jlpTAsNMeioUrDrzCW25oL8q4Go40UTLJuCNbIdoHUuWeMenGiKGGN1+OJgdSlQ0A07FZUE4hZmB5+12BWBgHKeVMXwtBonUdKgBFhV1e1WN1WynYoAObXGile5oPYnVgyCRlaNh7EQ/KOz2p3CRiQq9eNgRrzuCeRcIxtNVJoaMgszJXFwxHUrqlQWVCKhQrxSqoqyqiXBQqlXClVcROqV8baKGfFAw3IJXxu7VAzNrQNPTRF6uRCVaYgEqiV4nYR0lSqdlFU5zjkB1lRuknynVG7YmC7WNyzPBSa6v2adaqaQ0YBO+NpAQXAgJFwVZckXBRTcQVmcG64uuiu+itJVJ84cloTjIDcVY0gqqOhbjQqXQURYKIqKKu8d4SL6DFMUtZdcU9f0Kl7wXYUUaq4icxD6VAPSFimuhy1O2UWWblFBFrRTFJwDdikRUChQ+gbRBq0fSpW6oWCw0FclrBUVa0hWAhUtO5TBCgk44pEhJyhVBOopSiyW2ystERY4dDtrStF5FcKFJ4R5+zyvsVpdFPUNIIwyNRgehdC+HuLh9ok71O32RtojunBw5Lt39lyIpJLJKY5gc8W+8LtxuuPLjjqAmpwAGwgZ9KBg4kbWnuKhG8OAIN4HI7+HSpbeo9xWmEZZHNmcA3AVJI24nMblKN9cWZ8yufEfPcq5P2pwBod/WUizyvJFHVrTYeI3FUaGuDsR18E6rOyQOoXEtcDysu349quDqGjxdds3FBGbEH0HdyhbeVH6tncpy/a4Nd3Ku28qP1be5KKEpOTEP9T+5qNqTz5EXpP7mqKY370i1rhQhNJQRjM1nJ1LyGnNpFQepWC0QSGkrTZ3724t7Mx7VFRc0OzCC58T2tDxR7Dk9uI7VAnZ7lUzWwPv2d5adtNvSrW2mKTC0R6p3PYMOsfBEJCm6F1y/GRJHzmY06dyqColVCR6EKK6TRvCsazggAVyVjarlr0BjccQpOaSEBSBUMQZGTsUwwhMFOuChgoouGCaRQVp0SxqpUKoGcoLRVUMGIVlSpVTSSqoGTGgxUFihexoAkSTyjhwSrTAKiR4lLA7MFFOqCYwyCRUAShVDqlVKqVQgb5LoyPUEtc2mJA6UiVBxoqJayPe1RMg+y/2qNUqoJGUg4Y9SiH1fWlEKFfLVFrHUGITMiqqiqYJOlI+yVHXf6So1co3zWlFQPeK8l3YhriNhUiSdiKb0MBdTOtFnkN5x2q97ajGqocDXYoG1oaMc1F7du9SBqBUJOcKUGSC+xYVWoVCy2QgLTebvUVMFTBVQdxUga5KCwnBV1U64Ks5oGCiqRSREiaihWK3WVtoZTJ7eS73LWhwvBUcCzzPs8jo5W4ZOaV0o3XmhwN5tHUd1HPio2+xidtRQSN5J38CudZrQ+CR0byWAmjhRdJXHlxx0XftbvnaVYQHChCrPny8cl2R34n4qwFaYVyNqfKNCMn/FRY8s+re3Dd/T8FaDeJBAw4qDmilCLzN20KhuBMRcHXmBrgDuwyKjbD5UVPu29yjdcKgPNHNIvg5imRUraKPjA+7b3KDOiQ+RFTnO7moSk5EXpO7mopo3JdIQgdUdyRRkEDUC0EYgJ9lUIKg2SF1+F7mOG0FXC1sfhaoqH7yMUPWMikAouaCMQgu1Jc2/A5szBndzHSMwhZCx0br0Ti1wyINChQehA4KTehQrtTBxXF6U9qdeCgEwgmDwQDgoDBMIJjPJG5RGKaglQbk89ihXoSQTqAip2BQqiqCRqeA4IwbsUC5ArtQSrVFQAlkiqojra4NaSirzsaPanXahBW4uGbwOpQIkPJc49QCvCKK6YziCV3LlI6FZHCIzUVJ3kqwioySNdqaYiVAglTPQkW14IK0UQYqGrcOCQNOU2nFUSpwULuNaKwAHJRu4oIONBWiqMjtyvLMFW5lBkqK9Y7ci+a1opAcEUO5VCEh3JiQ7k6bwphgu5KKV683JVPbirRlSiTgTjRQQAwCTm5YKwN4ILa7FNErON4V1BuUIW02K0DgikBwU2pBqYCCQSfmmOhJygikc0ZoQCK8EsUIBzbw4rn2+x68XmUErcjzhuXQqovbUKypZvhwrNanQuLJASzJzSuix7boIdeY7ku9xVOkLHrvrIxSUZjnf3WKyWkxOo4VYeU0rpK4cuOOoGASF1KEihUqqtjxQUN5h5LvcVOvsWmEZAAHUyLHYdSjbMTH6tncnKcD6Lu5K2Zx4fum9yCiqUnJi9J/c1IokxbF6T+5qimhFUIEjbgjqS2qh7KlIdCQzT6AgOpCSSBlCWKEHbGKkKKoFMELg9K0JhVhwTBQWJKF5K8gtrglVVXkXkFtUEqq8Ei/ggtJUSScKKq9VMOVwWtFE64qq8i8gtrwSvgZqAdwSqKYoLahMFZoz5RoMFaHDcgtQq7wSvBQWKEhc1pLRVF5FVRSySR2NGqxklcHih4qD20N5uabS14oRiqLqbgEqA5hUh9w0OSsDgVAnMpizA7kg+uBFCpXlB2PxQSUXDBQvEYOCd4HJVEQAmWhKlUKhgKwAFqqrRSBFFFTDRsCd0FVhyYcNygtDG0yTuBQDwneCCQAGQUq8FAFIOxUFg6E1WHJ3kVYOpJ25QDgguwwQLIoUCcUXlRIoUCaIqgmkoVRVAPbtC5ukLHrKzRD6wZt53910q1Vcja4hWFm+K4tktJiNCKtObSukx7boIN6M5HdwKx6QslSZoW+Vm5u/is9ktRiNM2nNu9dJXn5ccdSbI+i7uSthxjH+0zuVeDoy9jqsuOpwwyUrXnFh+7b3KsKkpOTEf9Tu5qVUnnyYvSd3NRU9qD0KNUqoJdKFGu9FUDwRikTsSriin0pEhKvalXJBKqFCqEHYDk73D2KkOReXJ6Vwci8qb3BF4KYLw5Ad80VF7FF9MRfeSLlTrMKhRvVVwXX9gSrjvVQcNyYdUqi0OTDlUCmHcFBbe+aIrwVdU6oqyu4JGpUKhFdwyRALzDgKptl3pUJ29iGxtrUoLCbwzVZa8YtcetTqiqCAke3lCvQpiVu6iVQUsN1UExIDkVB2BvM7Ei1p2KBbdPkoLDKS2haa9CURcBiMOhDHg9KkDQIJ1r/6SJ4KNQkTRFMnelQFIu4JE8EQY7CguO6qiSlVUSvU2J3lXUbksNyC4PqmHKivBMOQXhyYcqQ5MFBbeRex/sq7yKqC2980TDlUCpBwpgirL1didVVUIrVQSc7FRBUXFRvK4LLyL3zRV3uCVUFl5Faqu8ioQWXkVoqgfYnUIB4xqFy7dZaEzQji5oHtC6lVU8UNQrEs1ybNaXsqGuIDhdd0FdO2EXIaGouNy6FzrbZtWTLEPI2jm/2UbNM5wDCatzAOxdJXC8crVVDvKYygrccS7gDSnch0Z1Ye3EbeCqJcCHRmjhtVRbVAOGSg1zZK3QGuHKb7xwSrjvUE+pFepV1wRUIJl3BK9wUL1Bgle4ILKk0+CQO4KFdlEVVVOvBCrvIQdIOQHYqonZmgOOa5PQtvIqqq9iL1BiqLb284pX1TeJOCAabEwXB29OuIVNVIIiyqYKgOhSAOCCYKmFU3iFJpUVYnioIrVQTCYUASglBZXgiqrqipQWVSrkoVRXignUor2KslBKCdUiVCp2hFUAcDVqmHVAoqyo1ulUXVTqqgap1NEEyapHFRJ4JE8EElHao1SriiGSgkqJKQVE73BMFV1RjlmgtGaYOCrBNEAoLap1OSqBTrioq0FF5V1xRVBaCiqrBRVQTJUSUqlR24hUTqkVAE7kIqVU61CrTqaIJIBUKorTNETBQThRQqlVBFwpswWF9mMU2sjHkHMc1bziqnVBp2qxLNKGSjQMgFCaOnlMFW7Ru/sqpQYnXm4tPDJWxS1GOxdHGzFDhiHNN1wxBCkx4mNKUk2gZO6PgpTR/aYMNo3LM9oPAjKiItrgEqqLZBIbrxSTYdj/7pUINDhvFEEqorwUcdyW7BFTrVKqjXglXpQTrjRCgDj/ZCDeHVoi8qryVSaUWHoWX0Cqg0dKkMkE2k9aYPaoD2qQ4oJbVIbwoDemFBMbFIFV1yTByUFgTBKgDkiuKCwFAcq64jBAO4ILKph2CqCdSgsDkXlXe3pXkFt5K9gq7yVSEFpdileVdepFcaoiyvYEVVddyVckFodvSdioVwRVAA3VNr6quqjjvoqL725KqqDiBimCaILCVEu4KNUqoJVNeCCcsEgdyVUEq8KoGxRqEwUEhWqAkDlQoCCQTruzUa8UVQSBRXFRJSB4oLA5KqrrRF5BbeCiXKF7JIurtQTDkByqrinexGCKnepsTDqitFVXcgFBaHdCjVRqUV3oJXuHsTqq6orignWoySdioA9KYNOCCtwpg4YHgs7w6FwIxZsWp9CqXZEHEHYrKlmnHJUZqEseF5o6W7lQ6sThuORV0claYrbhZih7Q4ZJslBAZMQHZB/uPxVsrM3sFDtaNnELM4BwpTFVVpqDQihSrkq2S3QI5j5OTXbW/2UnAtz2413oGSlXJJRqgnXh7EKsneEINoqpN6EIXN3MHEKQJ3YoQgOhMFCFFSB4IBQhRDDqpAoQqJA7kB3BCFAw75oi9vQhVQHVywTvIQgLyQKEKICUXkIVADhgiu9CECB3JgoQgK1ReQhAqoqhCoXSivBCFAXvmiK7ghCoAUVQhQFUwhCAB4Jh2I+CEIGHHrSrjh3IQgKovcEIQCj1IQgAUs0IVEa7ggOp/6QhA72+qQdXJCEDvIvIQgQP8A6QTVCEUqoDsMEIRAXbwoOxQhQVGhF1wqFndWNwGYORQhajPKeF0cuWw9yjKyvlMHSAPaEIW3JQQHChGaTH6ujJAXR51AxHQhCKk4UoRQtORG1InchCBE8EIQiP/Z",
 "N1": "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",
 "N2": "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"
};
function previewRoom(){
 const key=(dialog.classList.contains('dark')?'N':'L')+(activeRoom()==='pet'?1:2);
 if(still.dataset.view!==key){
  still.dataset.view=key;
  still.style.backgroundImage='url("data:image/jpeg;base64,'+previews[key]+'")';
 }
}
let studio,sceneKey='',loaded=false,resizeJob,sceneObserver,styleObserver,previousSize='';
const activeRoom=()=>['adopt','pet','edit','diary'].includes(page)?'pet':'arena';
function themeSync(){
 dialog.classList.toggle('quiet',document.body.classList.contains('ib-reduce'));
 const night=document.body.classList.contains('theme-infernal');
 dialog.classList.toggle('dark',night);
 if(studio && (studio.get().theme==='N')!==night){
  previewRoom();vista.classList.remove('ready');
  studio.set({theme:night?'N':'L'});
 }
}
function showScene(){
 if(!dialog.open)return;
 const type=activeRoom(),spot=type==='pet'?1:2;
 previewRoom();
 const pause=page==='play'||document.hidden;
 if(studio){
  if(pause){if(loaded)studio.pause(true);return}
  studio.pause(false);
  if(sceneKey!==type){
   sceneKey=type;
   if(!studio.settled)vista.classList.remove('ready');
   studio.set({page:spot});
  }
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
   const state=api.get();
   if(state.building||state.held||state.page!==(activeRoom()==='pet'?1:2))return;
   loaded=true;vista.classList.add('ready');
   if(page==='play'||document.hidden)api.pause(true);
  };
  api.onLoaded=reveal;
  api.onState=()=>{if(api.settled)reveal();else vista.classList.remove('ready')};
  previousSize=vista.clientWidth+'x'+vista.clientHeight;
  if(!window.ResizeObserver)return;
  sceneObserver=new ResizeObserver(()=>{
   clearTimeout(resizeJob);
   resizeJob=setTimeout(()=>{
    if(!dialog.open||studio!==api)return;
    const size=vista.clientWidth+'x'+vista.clientHeight;
    if(vista.clientWidth&&vista.clientHeight&&size!==previousSize){
     previousSize=size;vista.classList.remove('ready');
     api.set({rebuild:true,page:activeRoom()==='pet'?1:2});
    }
   },175);
  });
  sceneObserver.observe(vista);
 }catch(e){console.warn('Sanctuary room',e);vista.classList.add('fallback')}
}
function closeScene(){
 clearTimeout(resizeJob);sceneObserver?.disconnect();styleObserver?.disconnect();
 if(studio){studio.destroy();studio=null}
 still.removeAttribute('style');delete still.dataset.view;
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
 closeScene();dialog.close();host.classList.remove('open');window._gdSyncLife?.();page='';match=null;main.innerHTML='';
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
  dialog.showModal();host.classList.add('open');window._gdSyncLife?.();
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
