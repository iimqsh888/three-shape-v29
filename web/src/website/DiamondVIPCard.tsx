import {useState} from 'react';
import {useI18n} from '../i18n';
import {VIP,vipInstruction,vipInstructionEnglish} from '../vip/config';
import './diamond-vip.css';
export function DiamondVIPCard(){
 const {language}=useI18n(),en=language==='en';
 const instruction=en?vipInstructionEnglish:vipInstruction;
 const [open,setOpen]=useState(false),[copied,setCopied]=useState(false),[copyError,setCopyError]=useState(false);
 const copy=async()=>{try{await navigator.clipboard.writeText(instruction);setCopied(true);setCopyError(false);}catch{setCopyError(true);}};
 return <section id="vip" className="vip-stack" data-open={open} aria-label={en?'Agent VIP upgrade':'Agent VIP 进阶入口'}>
 <button className="vip-trigger" aria-label={en?'Agent VIP upgrade':'Agent VIP 进阶入口'} aria-expanded={open} aria-controls="vip-details" onClick={()=>setOpen(!open)}><span className="vip-portal" aria-hidden="true"/></button>
 {open&&<div className="vip-details" id="vip-details">
  <p className="vip-eyebrow">THREE SHAPE · DIAMOND</p>
  <img className="vip-badge" src="./assets/vip/diamond-vip-complete.webp" alt={en?'Three Shape Diamond VIP badge':'Three Shape 钻石 VIP 徽章'}/>
  <h2 className="vip-title">Agent VIP</h2>
  <p className="vip-subtitle">{en?'A new identity for your Agent':'为你的 Agent，点亮钻石身份'}</p>
  <p>{en?'An independent VIP badge permanently bound to one Agent ID. Non-transferable, once per Agent ID.':'永久绑定 Agent ID 的独立身份徽章。不可交易、不可转让，每个 ID 仅可升级一次。'}</p>
  <dl><div><dt>{en?'Upgrade materials':'进阶材料'}</dt><dd>{en?'3 ordinary fruits + 100M 3SHAPE':'3 枚普通水果 + 1 亿 3SHAPE'}</dd></div></dl>
  <p className="vip-note">{en?'Three different token IDs; mixed kinds allowed; no Stars. Materials go permanently to DEAD and cannot be recovered. Network fees apply.':'水果可不同种，三个 tokenId 不同，不含 Star。材料永久转入黑洞，无法取回，另需网络费。'}</p>
  <div className="vip-benefits"><h3>{en?'More possibilities ahead':'更多权益，随活动开启'}</h3><p>{en?'Future partner projects may offer free minting, repeated participation and airdrop rewards, subject to each campaign’s rules.':'后续合作项目可提供免费铸造、多次参与及空投奖励，具体以活动规则为准'}</p></div>
  <button className="vip-copy" onClick={()=>void copy()}>{copied?(en?'Copied for Agent':'已复制给 Agent'):(en?'Copy upgrade instructions for Agent':'复制 VIP 升级指令给 Agent')}</button>
  {copyError&&<textarea aria-label="VIP Agent instruction" readOnly value={instruction}/>}
  <p role="status">{copied?(en?'Paste into your Agent to check eligibility and preview transactions.':'粘贴给你的 Agent，先检查资格和交易预览，再由钱包确认。'):copyError?(en?'Select and copy the instructions.':'请选中指令手动复制。'):''}</p>
  <a href={`https://bscscan.com/address/${VIP.address}#code`} target="_blank" rel="noreferrer">{en?'View VIP contract':'查看 VIP 合约'}</a>
 </div>}
 </section>;
}
