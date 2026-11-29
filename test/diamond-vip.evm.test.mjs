import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'node:http';
import solc from 'solc';
import ganache from 'ganache';
import {BrowserProvider, ContractFactory, parseEther} from 'ethers';

const files = ['contracts/ThreeShapeDiamondVIPV29.sol', 'contracts/ThreeShapeV29.sol', 'contracts/test/VIPRegistryV29.sol'];
const input = {language:'Solidity', sources:Object.fromEntries(files.map(f=>[f,{content:fs.readFileSync(f,'utf8')}])), settings:{optimizer:{enabled:true,runs:200},evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object']}}}};
const output = JSON.parse(solc.compile(JSON.stringify(input), {import:name=>{
  try { return {contents:fs.readFileSync(`node_modules/${name}`,'utf8')}; }
  catch { return {error:`Missing ${name}`}; }
}}));
assert.deepEqual((output.errors??[]).filter(e=>e.severity==='error'), []);
const find = name => Object.values(output.contracts).map(cs=>cs[name]).find(Boolean);

test('diamond VIP: exact payment, identity binding, material validation, soulbound and atomic rollback', async()=>{
  const badge=fs.readFileSync(new URL('../web/public/assets/vip/diamond-vip.png',import.meta.url));
  const imageServer=createServer((req,res)=>{
    if(req.url!=='/diamond-vip.png'){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':'image/png'});res.end(badge);
  });
  await new Promise(resolve=>imageServer.listen(0,'127.0.0.1',resolve));
  const imageURI=`http://127.0.0.1:${imageServer.address().port}/diamond-vip.png`;
  const engine=ganache.provider({logging:{quiet:true},chain:{chainId:1337}});
  const provider=new BrowserProvider(engine,'any',{cacheTimeout:-1}); provider.pollingInterval=10;
  try {
    const signer=await provider.getSigner(), other=await provider.getSigner(1);
    const wallet=await signer.getAddress(), stranger=await other.getAddress();
    const deploy=async(name,args=[])=>{
      const a=find(name); assert(a.evm.deployedBytecode.object.length/2<=24576);
      const c=await new ContractFactory(a.abi,'0x'+a.evm.bytecode.object,signer).deploy(...args);
      await c.waitForDeployment(); return c;
    };
    const registry=await deploy('VIPRegistryV29');
    const fruit=await deploy('ThreeShapeNFTV29',[wallet]);
    const token=await deploy('ThreeShapeTokenV29',[wallet,wallet]);
    const vip=await deploy('ThreeShapeDiamondVIPV29',[registry.target,fruit.target,token.target,imageURI]);
    const dead=await vip.DEAD(), cost=parseEther('100000000');
    await (await registry.mint(wallet,0)).wait();
    await (await registry.mint(wallet,42)).wait();
    await (await registry.mint(stranger,99)).wait();
    for (const kind of [1,2,8,9]) await (await fruit.mintTo(wallet,kind)).wait();
    await (await token.mintPlayer(wallet,cost)).wait();
    const supply=await token.totalSupply();
    await assert.rejects(vip.upgrade.staticCall(99,[1,2,3]),/not Agent owner/);
    await assert.rejects(vip.upgrade.staticCall(0,[1,1,3]),/duplicate fruit/);
    await assert.rejects(vip.upgrade.staticCall(0,[1,2,4]),/not ordinary fruit/);
    await assert.rejects(vip.connect(other).upgrade.staticCall(99,[1,2,3]),/not fruit owner/);
    await assert.rejects(vip.upgrade.staticCall(0,[1,2,3])); // missing ERC20 allowance
    await (await token.approve(vip.target,cost)).wait();
    // A real reverted transaction must undo ERC20 payment when fruit approval fails.
    await assert.rejects(async()=>{ await (await vip.upgrade(0,[1,2,3],{gasLimit:2000000})).wait(); });
    assert.equal(await token.balanceOf(wallet),cost);
    assert.equal(await token.balanceOf(dead),0n);
    assert.equal(await token.allowance(wallet,vip.target),cost);
    assert.equal(await vip.isDiamond(0),false);
    assert.equal(await vip.totalUpgraded(),0n);
    for (const id of [1,2]) await (await fruit.approve(vip.target,id)).wait();
    // Failure on the third fruit also rolls back transfers of the first two.
    await assert.rejects(async()=>{ await (await vip.upgrade(0,[1,2,3],{gasLimit:2000000})).wait(); });
    for (const id of [1,2,3]) assert.equal(await fruit.ownerOf(id),wallet);
    assert.equal(await token.balanceOf(dead),0n);
    await (await fruit.approve(vip.target,3)).wait();
    const receipt=await (await vip.upgrade(0,[1,2,3],{gasLimit:2000000})).wait();
    assert(receipt.logs.some(l=>{try{return vip.interface.parseLog(l)?.name==='DiamondUpgraded';}catch{return false;}}));
    assert.equal(await vip.ownerOf(0),wallet);
    assert.equal(await vip.isDiamond(0),true);
    assert.equal(await vip.isDiamond(42),false);
    assert.equal(await vip.totalUpgraded(),1n);
    assert.equal(await token.balanceOf(dead),cost);
    assert.equal(await token.totalSupply(),supply);
    assert.equal(await token.balanceOf(wallet),0n);
    for (const id of [1,2,3]) assert.equal(await fruit.ownerOf(id),dead);
    assert.equal(await fruit.ownerOf(4),wallet);
    await assert.rejects(vip.upgrade.staticCall(0,[1,2,3]),/already diamond/);
    for (const run of [()=>vip.transferFrom.staticCall(wallet,stranger,0),()=>vip['safeTransferFrom(address,address,uint256)'].staticCall(wallet,stranger,0),()=>vip['safeTransferFrom(address,address,uint256,bytes)'].staticCall(wallet,stranger,0,'0x'),()=>vip.approve.staticCall(stranger,0),()=>vip.setApprovalForAll.staticCall(stranger,true)]) await assert.rejects(run());
    const uri=await vip.tokenURI(0), metadata=JSON.parse(Buffer.from(uri.split(',')[1],'base64').toString());
    assert.equal(metadata.image,imageURI);
    const loadedImage=await fetch(metadata.image);
    assert.equal(loadedImage.status,200);
    assert.equal(loadedImage.headers.get('content-type'),'image/png');
    assert.deepEqual(Buffer.from(await loadedImage.arrayBuffer()),badge);
    assert.equal(metadata.attributes[1].value,'0');
    await assert.rejects(vip.tokenURI(42));
    // No code dependencies are accepted, even on isolated test chains.
    const a=find('ThreeShapeDiamondVIPV29');
    await assert.rejects(new ContractFactory(a.abi,'0x'+a.evm.bytecode.object,signer).deploy(wallet,fruit.target,token.target,'ipfs://badge'));
  } finally {provider.destroy(); await engine.disconnect(); await new Promise(resolve=>imageServer.close(resolve));}
});

test('BSC deployment pins all three production dependencies', async()=>{
  const engine=ganache.provider({logging:{quiet:true},chain:{chainId:56}});
  const provider=new BrowserProvider(engine,'any',{cacheTimeout:-1}); provider.pollingInterval=10;
  try {
    const signer=await provider.getSigner();
    const a=find('VIPRegistryV29');
    const mock=await new ContractFactory(a.abi,'0x'+a.evm.bytecode.object,signer).deploy(); await mock.waitForDeployment();
    const v=find('ThreeShapeDiamondVIPV29');
    const factory=new ContractFactory(v.abi,'0x'+v.evm.bytecode.object,signer);
    const pinned=['0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F','0xcC819bFcD4F649A425705c6a0219Cd78920fC952','0xb347a0D45c84f485dA649cda973b88b1267AF4B2'];
    // Inject local fixture code only, to exercise constructor guards without mainnet writes.
    for (const address of pinned) await provider.send('evm_setAccountCode',[address,await provider.getCode(mock.target)]);
    for (let i=0;i<3;i++) {
      const args=[...pinned]; args[i]=mock.target;
      await assert.rejects(provider.call(await factory.getDeployTransaction(...args,'ipfs://badge')), /wrong BSC dependency/);
    }
    const vip=await factory.deploy(...pinned,'ipfs://badge'); await vip.waitForDeployment();
    assert.equal(await vip.registry(),pinned[0]);
    assert.equal(await vip.fruit(),pinned[1]);
    assert.equal(await vip.paymentToken(),pinned[2]);
  } finally {provider.destroy();await engine.disconnect();}
});
