import fs from 'node:fs';
import {ContractFactory,Contract,keccak256,formatEther} from 'ethers';
import {mainnetReadOnlyProvider,READ_METHODS} from './lib/bsc-mainnet-readonly.mjs';
const artifact=JSON.parse(fs.readFileSync('deployments/diamond-vip-mainnet/build/ThreeShapeDiamondVIPV29.json'));
const old=JSON.parse(fs.readFileSync('deployments/diamond-vip-mainnet/deployment.json'));
const imageURI='https://raw.githubusercontent.com/iimqsh888/three-shape-v29/5de2a1ac820967f61877038c8ca35a39467a3a7b/web/public/assets/vip/diamond-vip-complete.png';
const args=[...old.dependencies,imageURI];
const {data}=await new ContractFactory(artifact.abi,artifact.bytecode).getDeployTransaction(...args);
READ_METHODS.add('eth_gasPrice');READ_METHODS.add('eth_estimateGas');
const p=mainnetReadOnlyProvider();
try{
 if((await p.getNetwork()).chainId!==56n)throw Error('Wrong chain');
 const gas=await p.estimateGas({from:old.deployer,data,value:0n});
 const price=BigInt(await p.send('eth_gasPrice',[]));
 const total=await new Contract(old.contract,artifact.abi,p).totalUpgraded();
 const plan={status:'awaiting-user-wallet-signature',chainId:56,from:old.deployer,value:'0x0',data,initCodeHash:keccak256(data),imageURI,constructorArguments:args,oldContract:old.contract,oldTotalUpgraded:String(total),gasEstimate:String(gas),estimatedFeeBNB:formatEther(gas*price),absoluteFeeCapBNB:'0.001',abi:artifact.abi,compiler:artifact.compiler,publicTransactionsSent:0,testsRun:false,preparedAt:new Date().toISOString()};
 fs.writeFileSync('deployments/diamond-vip-mainnet-replacement/signing-plan.json',JSON.stringify(plan,null,2)+'\n');
 fs.copyFileSync('deployments/diamond-vip-mainnet/build/standard-input.json','deployments/diamond-vip-mainnet-replacement/standard-input.json');
 console.log(JSON.stringify({status:plan.status,estimatedFeeBNB:plan.estimatedFeeBNB,oldTotalUpgraded:plan.oldTotalUpgraded,initCodeHash:plan.initCodeHash}));
}finally{p.destroy();}
