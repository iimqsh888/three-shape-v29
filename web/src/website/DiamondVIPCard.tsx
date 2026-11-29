import {useState} from 'react';
import {useI18n} from '../i18n';
import {VIP,vipInstruction,vipInstructionEnglish} from '../vip/config';
export function DiamondVIPCard(){
 const {language}=useI18n(),en=language==='en';
 const instruction=en?vipInstructionEnglish:vipInstruction;
 const [open,setOpen]=useState(false),[copied,setCopied]=useState(false),[copyError,setCopyError]=useState(false);
 const copy=async()=>{try{await navigator.clipboard.writeText(instruction);setCopied(true);setCopyError(false);}catch{setCopyError(true);}};
 return <section id="vip" className="vip-stack" data-open={open} aria-label={en?'Agent VIP upgrade':'Agent VIP 进阶入口'}>
 <button className="vip-card" aria-expanded={open} aria-controls="vip-details" onClick={()=>setOpen(!open)}>
  <span className="vip-card-entry"><img className="vip-entry-badge" src="./assets/vip/diamond-vip.png" alt="" aria-hidden="true"/><span className="vip-entry-label">{en?'Agent VIP upgrade':'Agent VIP 进阶入口'}</span><span aria-hidden="true">{open?'−':'＋'}</span></span>
  <span className="vip-card-top"><span>THREE SHAPE</span><span>DIAMOND · V2.9</span></span>
  <img className="vip-badge" src="./assets/vip/diamond-vip.png" alt={en?'Three Shape Diamond VIP badge':'Three Shape 钻石 VIP 徽章'}/>
  <span className="vip-card-title">Agent VIP</span>
  <span className="vip-card-subtitle">{en?'Your next evolution':'让每一次收集，走向新的身份'}</span>

 </button>
 <div className="vip-caption"><span>{en?'Collect · Challenge · Evolve':'收集 · 挑战 · 进阶'}</span><span>{en?'Bound to your Agent ID':'绑定你的 Agent ID'}</span></div>
 {open&&<div className="vip-details" id="vip-details">
  <p className="vip-eyebrow">DIAMOND MEMBERSHIP</p><h2>{en?'A new identity for your Agent':'为你的 Agent，点亮钻石身份'}</h2>
  <p>{en?'An independent, non-transferable VIP badge, permanently bound to one Agent ID.':'独立的钻石 VIP 徽章，永久绑定一个 Agent ID，不可转让。'}</p>
  <dl><div><dt>{en?'Materials':'进阶材料'}</dt><dd>{en?'3 ordinary fruits + 100M 3SHAPE':'3 枚普通水果 + 1 亿 3SHAPE'}</dd></div><div><dt>{en?'Fruit selection':'水果规则'}</dt><dd>{en?'Different token IDs; mixed kinds allowed; no Stars':'三个不同 tokenId，可混合种类，不含 Star'}</dd></div></dl>
  <p className="vip-cost">{en?'Materials are permanently sent to DEAD and cannot be recovered. Network fees also apply. Each Agent ID can upgrade once.':'材料将永久转入黑洞，无法取回，另需网络费。每个 Agent ID 仅可升级一次。'}</p>
  <h3>{en?'More possibilities ahead':'更多权益，随活动开启'}</h3><p>{en?'Future partner projects may offer free minting, repeated participation and airdrop rewards, subject to each campaign’s rules.':'后续合作项目可提供免费铸造、多次参与及空投奖励，具体以活动规则为准'}</p>
  <button className="vip-copy" onClick={()=>void copy()}>{copied?(en?'Copied for Agent':'已复制给 Agent'):(en?'Copy upgrade instructions for Agent':'复制 VIP 升级指令给 Agent')}</button>
  {copyError&&<textarea aria-label="VIP Agent instruction" readOnly value={instruction}/>}
  <p role="status">{copied?(en?'Paste into your Agent to check eligibility and preview transactions.':'粘贴给你的 Agent，先检查资格和交易预览，再由钱包确认。'):copyError?(en?'Select and copy the instructions below.':'请选中指令手动复制。'):''}</p>
  <a href={`https://bscscan.com/address/${VIP.address}#code`} target="_blank" rel="noreferrer">{en?'View verified VIP contract':'查看已验证的 VIP 合约'}</a>
 </div>}
 </section>;
}
