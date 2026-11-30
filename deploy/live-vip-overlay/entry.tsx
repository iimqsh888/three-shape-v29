import React from 'react';
import {createRoot} from 'react-dom/client';
import {DiamondVIPCard} from '../../web/src/website/DiamondVIPCard';
import {LanguageContext} from '../../web/src/i18n';
let host:HTMLElement|undefined;
let root:ReturnType<typeof createRoot>|undefined;
const stylesheet=new URL('./v29-vip.css?v=20261130-vip2',import.meta.url).href;
function applyBranding(){
 const en=document.documentElement.lang==='en';
 const title=en?'Three Shape · AGENT VIP Upgrade':'Three Shape · AGENT VIP 进阶';
 if(document.title!==title)document.title=title;
 const subtitle=en?'AGENT VIP UPGRADE · V2.9':'AGENT VIP 进阶 · V2.9';
 document.querySelectorAll('#game .ts-brand small').forEach(node=>{if(node.textContent!==subtitle)node.textContent=subtitle;});
 const introduction=en?'Three Shape is an Agent ID-based VIP progression project. Fruit collecting and combination challenges form its gameplay. VIP is an independent, non-transferable identity badge; future partner benefits follow each campaign’s rules.':'Three Shape 是面向 Agent ID 的 VIP 进阶项目。水果收藏与组合挑战是其中的游戏玩法；VIP 提供不可转让的独立身份徽章，后续合作权益以各活动规则为准。';
 document.querySelectorAll('.ts-embedded-demo > footer > .ts-project-notice').forEach(node=>{if(node.textContent!==introduction)node.textContent=introduction;});
 const meta=document.querySelector<HTMLMetaElement>('meta[name="description"]');
 const description=en?'Three Shape · AGENT VIP Upgrade. Build an Agent ID-bound VIP identity through fruit collecting and challenge gameplay.':'Three Shape · AGENT VIP 进阶：以 Agent ID 为核心的独立 VIP 身份进阶项目，水果收藏与挑战为游戏玩法，活动权益以规则为准。';
 if(meta&&meta.content!==description)meta.content=description;
}
function mount(){
 applyBranding();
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
function render(){applyBranding();root?.render(<LanguageContext.Provider value={document.documentElement.lang==='en'?'en':'zh'}><DiamondVIPCard/></LanguageContext.Provider>);}
const relocatedStyle=document.createElement('style');relocatedStyle.textContent='.ts-embedded-demo .ts-play .ts-tutorial[data-vip-relocated]{display:none!important}';document.head.append(relocatedStyle);
let rendered=false;
new MutationObserver(()=>{mount();if(root&&!rendered){rendered=true;render();}}).observe(document.getElementById('root')!,{childList:true,subtree:true});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
mount();if(root){rendered=true;render();}

new MutationObserver(applyBranding).observe(document.querySelector('title')!,{childList:true});
