import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {Wallet,Contract,ContractFactory,Transaction,formatEther,keccak256} from 'ethers';
import {testnetProvider,requireTestnet,READ_RPC} from './lib/bsc-testnet-rpc.mjs';
import {compileVIP} from './compile-vip.mjs';

export const IMAGE_URI='https://raw.githubusercontent.com/iimqsh888/three-shape-v29/905a3881c5da757d4bf3de7b405c716f2637ccd4/web/public/assets/vip/diamond-vip.png';

export async function runTestnetVIP({provider,wallet,directory='deployments/diamond-vip-testnet',local=false}) {
  await requireTestnet(provider);
  const {artifacts,bytecodeHash}=compileVIP(path.join(directory,'build'));
  const file=path.join(directory,'deployment.json');
  const state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)): {
    chainId:97,mode:local?'local chain 97 simulation':'public BSC testnet',
    notice:'Isolated TEST identity, fruits and token. NOT official Agent ID and NOT real 3SHAPE.',
    deployer:wallet.address,bytecodeHash,imageURI:IMAGE_URI,transactions:[],status:'prepared'
  };
  assert.equal(state.deployer,wallet.address);assert.equal(state.bytecodeHash,bytecodeHash);
  assert.equal(state.mode,local?'local chain 97 simulation':'public BSC testnet');
  const save=()=>fs.writeFileSync(file,JSON.stringify(state,null,2)+'\n');save();
  const fee=local?1_000_000_000n:(await provider.getFeeData()).gasPrice;
  assert(fee&&fee<=3_000_000_000n,'Unexpected testnet fee');
  // Budget for deployment plus approvals and upgrade; no real BNB is requested.
  const needed=fee*15_000_000n;
  if(await provider.getBalance(wallet.address)<needed){
    state.status='awaiting-testnet-gas';state.minimumBudgetTBNB=formatEther(needed);save();
    console.log(JSON.stringify({status:state.status,chainId:97,address:wallet.address,minimumBudgetTBNB:state.minimumBudgetTBNB,recommendedTBNB:'0.02'}));return state;
  }
  async function send(label,request){
    await requireTestnet(provider);
    let record=state.transactions.find(t=>t.label===label);
    if(!record){
      const tx=await wallet.populateTransaction({...request,chainId:97,gasPrice:fee,type:0});
      const signed=await wallet.signTransaction(tx),parsed=Transaction.from(signed);
      record={label,hash:keccak256(signed),nonce:parsed.nonce,status:'prepared'};
      state.transactions.push(record);save(); // persist before broadcast
      await provider.broadcastTransaction(signed);
    }
    let receipt=await provider.getTransactionReceipt(record.hash);
    if(!receipt){
      const pending=await provider.getTransaction(record.hash);
      if(!pending)throw Error('Saved transaction has no receipt or mempool entry. Inspect nonce before retry; do not resend blindly: '+record.hash);
      receipt=await provider.waitForTransaction(record.hash,1,60000);
    }
    assert(receipt&&receipt.status===1,'Transaction failed or still pending: '+record.hash);
    Object.assign(record,{status:'confirmed',blockNumber:receipt.blockNumber,gasUsed:String(receipt.gasUsed)});save();return receipt;
  }
  const harnessArtifact=artifacts.DiamondVIPTestnetV29;
  if(!state.harness){
    const factory=new ContractFactory(harnessArtifact.abi,harnessArtifact.bytecode,wallet);
    const receipt=await send('deploy isolated VIP harness',await factory.getDeployTransaction(IMAGE_URI));
    state.harness=receipt.contractAddress;save();
  }
  const harness=new Contract(state.harness,harnessArtifact.abi,wallet);
  state.contracts={registry:await harness.registry(),fruit:await harness.fruit(),token:await harness.token(),vip:await harness.vip()};save();
  const fruit=new Contract(state.contracts.fruit,artifacts.ThreeShapeNFTV29.abi,wallet);
  const token=new Contract(state.contracts.token,artifacts.ThreeShapeTokenV29.abi,wallet);
  const vip=new Contract(state.contracts.vip,artifacts.ThreeShapeDiamondVIPV29.abi,wallet);
  const cost=await vip.UPGRADE_COST(),dead=await vip.DEAD();
  if(!await vip.isDiamond(1)) {
    if(await token.allowance(wallet.address,vip.target)<cost)await send('approve test token',await token.approve.populateTransaction(vip.target,cost));
    if(!await fruit.isApprovedForAll(wallet.address,vip.target))await send('approve test fruits',await fruit.setApprovalForAll.populateTransaction(vip.target,true));
    await send('upgrade test Agent 1',await vip.upgrade.populateTransaction(1,[1,2,3]));
  }
  assert.equal(await vip.ownerOf(1),wallet.address);
  assert.equal(await vip.totalUpgraded(),1n);
  assert.equal(await token.balanceOf(dead),cost);
  assert.equal(await token.totalSupply(),cost);
  for(const id of [1,2,3])assert.equal(await fruit.ownerOf(id),dead);
  await assert.rejects(vip.upgrade.staticCall(1,[1,2,3]),/already diamond/);
  await assert.rejects(vip.transferFrom.staticCall(wallet.address,dead,1));
  const metadata=JSON.parse(Buffer.from((await vip.tokenURI(1)).split(',')[1],'base64').toString());
  assert.equal(metadata.image,IMAGE_URI);
  // Use the environment HTTPS proxy and a bounded timeout for the public image.
  const image=execFileSync('curl',['--fail','--silent','--show-error','--max-time','30',metadata.image],{maxBuffer:8*1024*1024});
  assert.equal(keccak256(image),keccak256(fs.readFileSync('web/public/assets/vip/diamond-vip.png')));
  state.status='tested';state.checkedAt=new Date().toISOString();
  state.checks=['VIP bound to test Agent 1','three mixed ordinary fruits at DEAD','100m test token at DEAD','totalSupply unchanged','duplicate upgrade rejected','VIP transfer rejected','metadata uses exact public badge'];
  save();console.log(JSON.stringify(state,null,2));return state;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const secretDir='/workspace/.secrets/three-shape-diamond-testnet';
  const provider=testnetProvider(READ_RPC);
  try{
    await requireTestnet(provider);
    const wallet=(await Wallet.fromEncryptedJson(fs.readFileSync(secretDir+'/wallet.keystore.json','utf8'),fs.readFileSync(secretDir+'/wallet.password','utf8'))).connect(provider);
    await runTestnetVIP({provider,wallet});
  } finally {provider.destroy();}
}
