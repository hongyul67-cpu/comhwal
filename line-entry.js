(()=>{'use strict';
if(window.__line25)return;window.__line25=1;
const file=new URL('line-mission.html?v=1217c',document.currentScript.src);
const title="컴퓨터활용능력 1급 · 12가지 상황 선택",anchor="#home",node=document.createElement('div');
node.setAttribute('data-mission-entry','');node.style.cssText='display:block;clear:both;width:100%;max-width:100%;box-sizing:border-box;margin:9px auto;max-width:min(100%,980px);grid-column:1/-1';
const launch=document.createElement('button');launch.type='button';launch.id='launchMission25';
launch.textContent='▶  현장 미션  ·  '+title;
launch.style.cssText='display:block;max-width:100%;box-sizing:border-box;background:#e1f5ee;color:#114e46;border:1px solid #92cbbf;border-radius:10px;min-height:44px;padding:9px 15px;line-height:1.45;font:bold 15px/1.46 system-ui,sans-serif;text-align:left;cursor:pointer;white-space:normal;word-break:keep-all;overflow-wrap:anywhere;touch-action:manipulation';
node.append(launch);
let dlg;
const css=document.createElement('style');css.textContent='@media print{[data-mission-entry],#mission25dialog{display:none!important}}#mission25dialog::backdrop{background:rgba(4,23,37,.72)}';document.head.append(css);
launch.addEventListener('click',e=>{e.stopPropagation();
 if(!dlg){
 dlg=document.createElement('dialog');dlg.id='mission25dialog';dlg.setAttribute('aria-label',title);
 dlg.style.cssText='width:min(1040px,100vw);height:min(950px,100dvh);max-width:100vw;max-height:100dvh;padding:0;border:none;margin:auto;border-radius:12px;background:#f3f6f5;color:#123;';
 const bar=document.createElement('div');bar.style.cssText='display:flex;justify-content:space-between;gap:4px;align-items:center;padding:4px 11px;background:#10383b;color:white;font:600 14px/1.35 system-ui;min-height:48px;box-sizing:border-box';
 bar.textContent='짝 미션 · 12문제';
 const back=document.createElement('button');back.type='button';back.textContent='이전 화면으로 ×';back.id='mission25close';
 back.style.cssText='border:0;background:#fff;color:#134744;font:700 14px system-ui;padding:6px 11px;border-radius:8px;min-height:38px;width:auto;cursor:pointer';bar.append(back);
 const page=document.createElement('iframe');page.title=title;page.id='mission25frame';page.src=file.href;page.style.cssText='display:block;border:0;width:100%;height:calc(100% - 48px);background:white;max-width:none';dlg.append(bar,page);document.body.append(dlg);
 back.onclick=()=>dlg.close();dlg.onclose=()=>{document.documentElement.style.overflow=dlg.dataset.prev;launch.focus({preventScroll:true})}
 }
 dlg.dataset.prev=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';dlg.showModal();const frame=dlg.querySelector('iframe');const fit=()=>{frame.style.height=Math.max(120,dlg.clientHeight-dlg.firstElementChild.offsetHeight)+'px'};fit();if(!dlg.fitObserver){dlg.fitObserver=new ResizeObserver(fit);dlg.fitObserver.observe(dlg);dlg.fitObserver.observe(dlg.firstElementChild)}
});
function attach(){const a=document.querySelector(anchor);if(!a)return;if(node.isConnected&&node.parentNode===a.parentNode)return;a.before(node)}
attach();if(!node.isConnected)new MutationObserver((_,ob)=>{attach();if(node.isConnected)ob.disconnect()}).observe(document.body,{subtree:true,childList:true})
})();