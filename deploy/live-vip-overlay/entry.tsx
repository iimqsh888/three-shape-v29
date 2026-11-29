import React from 'react';
import {createRoot} from 'react-dom/client';
import {DiamondVIPCard} from '../../web/src/website/DiamondVIPCard';
import {LanguageContext} from '../../web/src/i18n';
let host:HTMLElement|undefined;
let root:ReturnType<typeof createRoot>|undefined;
const stylesheet=new URL('./v29-vip.css?v=20261129-vip1',import.meta.url).href;
function mount(){
 const game=document.querySelector<HTMLElement>('.site-shell > #game');
 if(!game)return;
 if(!host){
  host=document.createElement('three-shape-vip');
  host.style.cssText='display:block;position:relative;z-index:1;visibility:hidden';
  const shadow=host.attachShadow({mode:'open'});
  const link=document.createElement('link');link.rel='stylesheet';link.href=stylesheet;
  link.onload=()=>{if(host)host.style.visibility='visible';};
  const container=document.createElement('div');
  shadow.append(link,container);root=createRoot(container);
 }
 if(game.previousElementSibling!==host)game.before(host);
 game.style.position='relative';game.style.zIndex='2';
 if(game.parentElement)game.parentElement.style.isolation='isolate';
}
function render(){root?.render(<LanguageContext.Provider value={document.documentElement.lang==='en'?'en':'zh'}><DiamondVIPCard/></LanguageContext.Provider>);}
const relocatedStyle=document.createElement('style');relocatedStyle.textContent='.ts-embedded-demo .ts-play .ts-tutorial[data-vip-relocated]{display:none!important}';document.head.append(relocatedStyle);
let rendered=false;
new MutationObserver(()=>{mount();if(root&&!rendered){rendered=true;render();}}).observe(document.getElementById('root')!,{childList:true,subtree:true});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
mount();if(root){rendered=true;render();}
