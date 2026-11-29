import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {Contract,keccak256,formatEther,getCreateAddress,AbiCoder} from 'ethers';
import {mainnetReadOnlyProvider} from './lib/bsc-mainnet-readonly-publicnode.mjs';
const directory='deployments/diamond-vip-mainnet-replacement',plan=JSON.parse(fs.readFileSync(directory+'/signing-plan.json')),old=JSON.parse(fs.readFileSync('deployments/diamond-vip-mainnet/deployment.json'));
const address='0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5',p=mainnetReadOnlyProvider();
try{
 assert.equal((await p.getNetwork()).chainId,56n);
 const code=await p.getCode(address);assert.notEqual(code,'0x');assert.equal(keccak256(code),old.runtimeCodeHash);
 const vip=new Contract(address,plan.abi,p);
 const [image,registry,fruit,token,cost,dead,total]=await Promise.all([vip.badgeImageURI(),vip.registry(),vip.fruit(),vip.paymentToken(),vip.UPGRADE_COST(),vip.DEAD(),vip.totalUpgraded()]);
 assert.equal(image,plan.imageURI);for(const [i,v]of [registry,fruit,token].entries())assert.equal(v.toLowerCase(),plan.constructorArguments[i].toLowerCase());assert.equal(cost,100000000n*10n**18n);assert.equal(dead.toLowerCase(),'0x000000000000000000000000000000000000dead');
 let hi=await p.getBlockNumber(),lo=hi-4000;
 while(lo+1<hi){const mid=Math.floor((lo+hi)/2);if(await p.getCode(address,mid)==='0x')lo=mid;else hi=mid;}
 const block=await p.getBlock(hi,true);const tx=block.prefetchedTransactions.find(t=>!t.to&&getCreateAddress({from:t.from,nonce:t.nonce}).toLowerCase()===address.toLowerCase());assert(tx,'creation transaction not located');assert.equal(tx.data.toLowerCase(),plan.data.toLowerCase());const receipt=await p.getTransactionReceipt(tx.hash);assert.equal(receipt.status,1);
 const record={chainId:56,status:'deployed-and-checked',contract:address,transactionHash:tx.hash,blockNumber:receipt.blockNumber,deployer:tx.from,nonce:tx.nonce,gasUsed:String(receipt.gasUsed),feeBNB:formatEther(receipt.fee),runtimeCodeHash:keccak256(code),dependencies:[registry,fruit,token],imageURI:image,totalUpgraded:String(total),replaces:old.contract,sourceVerification:'pending',checkedAt:new Date().toISOString()};
 fs.writeFileSync(directory+'/deployment.json',JSON.stringify(record,null,2)+'\n');fs.writeFileSync(directory+'/constructor-arguments.txt',AbiCoder.defaultAbiCoder().encode(['address','address','address','string'],plan.constructorArguments).slice(2)+'\n');fs.writeFileSync(directory+'/abi.json',JSON.stringify(plan.abi,null,2)+'\n');console.log(JSON.stringify(record,null,2));
}finally{p.destroy();}
