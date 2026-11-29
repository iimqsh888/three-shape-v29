import fs from 'node:fs';
import assert from 'node:assert/strict';
import {ContractFactory,AbiCoder,keccak256,getCreateAddress,toQuantity,formatEther} from 'ethers';
import {mainnetReadOnlyProvider,READ_METHODS} from './lib/bsc-mainnet-readonly.mjs';
import {IMAGE_URI} from './diamond-vip-testnet.mjs';
const directory='deployments/diamond-vip-mainnet';
const artifact=JSON.parse(fs.readFileSync(directory+'/build/ThreeShapeDiamondVIPV29.json'));
const config=JSON.parse(fs.readFileSync('web/src/contracts/config/bsc-mainnet.json')).contracts;
const fork=JSON.parse(fs.readFileSync('reports/diamond-vip-mainnet-fork.json'));
assert.equal(fork.status,'passed');assert.equal(fork.publicTransactionsSent,0);
const from='0x38cEC7F44d89F4dF6C977188947BdeB65d0358E8';
const args=[config.registry,config.nft,config.token,IMAGE_URI];
const request=await new ContractFactory(artifact.abi,artifact.bytecode).getDeployTransaction(...args);
READ_METHODS.add('eth_gasPrice');READ_METHODS.add('eth_estimateGas');
const p=mainnetReadOnlyProvider();
try{
 assert.equal((await p.getNetwork()).chainId,56n);
 for(const [name,address]of Object.entries(fork.dependencies))assert.equal(keccak256(await p.getCode(address)),fork.dependencyCodeHashes[name]);
 const nonce=await p.getTransactionCount(from,'pending');
 const gas=await p.estimateGas({from,data:request.data,value:0n});
 const gasLimit=gas*125n/100n;
 const gasPrice=BigInt(await p.send('eth_gasPrice',[]));
 const runtime=await p.call({from,data:request.data,gasLimit});
 const plan={status:'awaiting-user-wallet-signature',chainId:56,from,nonce,predictedAddress:getCreateAddress({from,nonce}),value:'0x0',data:request.data,initCodeHash:keccak256(request.data),runtimeCodeHash:keccak256(runtime),gasEstimate:String(gas),gasLimit:toQuantity(gasLimit),gasPrice:toQuantity(gasPrice),estimatedFeeBNB:formatEther(gas*gasPrice),maximumFeeBNB:formatEther(gasLimit*gasPrice),absoluteFeeCapBNB:'0.001',constructorArguments:args,contract:'contracts/ThreeShapeDiamondVIPV29.sol:ThreeShapeDiamondVIPV29',compiler:artifact.compiler,preparedAt:new Date().toISOString(),mainnetTransactionsSent:0};
 fs.writeFileSync(directory+'/signing-plan.json',JSON.stringify(plan,null,2)+'\n');
 fs.writeFileSync(directory+'/constructor-arguments.txt',AbiCoder.defaultAbiCoder().encode(['address','address','address','string'],args).slice(2)+'\n');
 console.log(JSON.stringify({...plan,data:'[deployment bytecode saved in signing-plan.json]'},null,2));
}finally{p.destroy();}
