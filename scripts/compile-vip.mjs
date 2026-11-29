import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import solc from 'solc';
import {keccak256} from 'ethers';

export function compileVIP(directory='deployments/diamond-vip-testnet/build') {
  const files=['contracts/ThreeShapeDiamondVIPV29.sol','contracts/ThreeShapeV29.sol','contracts/test/VIPRegistryV29.sol','contracts/test/DiamondVIPTestnetV29.sol'];
  const input={language:'Solidity',sources:Object.fromEntries(files.map(f=>[f,{content:fs.readFileSync(f,'utf8')}])),settings:{optimizer:{enabled:true,runs:200},evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object','evm.deployedBytecode.immutableReferences']}}}};
  const output=JSON.parse(solc.compile(JSON.stringify(input),{import:name=>{
    const content=fs.readFileSync(path.join('node_modules',name),'utf8');
    input.sources[name]={content};return {contents:content};
  }}));
  const errors=(output.errors??[]).filter(x=>x.severity==='error');
  if(errors.length)throw Error(errors.map(e=>e.formattedMessage).join('\n'));
  const artifacts={};
  for(const [source,contracts] of Object.entries(output.contracts)) for(const [name,c] of Object.entries(contracts)) {
    if(!source.startsWith('contracts/'))continue;
    if(c.evm.bytecode.object.length/2>49152||c.evm.deployedBytecode.object.length/2>24576)throw Error(name+' too large');
    artifacts[name]={abi:c.abi,bytecode:'0x'+c.evm.bytecode.object,deployedBytecode:'0x'+c.evm.deployedBytecode.object,source,compiler:solc.version()};
  }
  fs.mkdirSync(directory,{recursive:true});
  for(const [name,a]of Object.entries(artifacts))fs.writeFileSync(path.join(directory,name+'.json'),JSON.stringify(a,null,2)+'\n');
  fs.writeFileSync(path.join(directory,'standard-input.json'),JSON.stringify(input,null,2)+'\n');
  return {artifacts,input,bytecodeHash:keccak256(artifacts.DiamondVIPTestnetV29.bytecode)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const b=compileVIP();console.log('VIP and testnet harness compiled:',b.bytecodeHash);
}
