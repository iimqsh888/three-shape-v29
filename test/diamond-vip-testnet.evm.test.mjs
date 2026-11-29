import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ganache from 'ganache';
import {BrowserProvider,Wallet} from 'ethers';
import {runTestnetVIP} from '../scripts/diamond-vip-testnet.mjs';

test('testnet deployment runner deploys and upgrades atomically; rerun does not spend twice',async()=>{
 const engine=ganache.provider({logging:{quiet:true},chain:{chainId:97},wallet:{totalAccounts:1,defaultBalance:10}});
 const provider=new BrowserProvider(engine,'any',{cacheTimeout:-1});provider.pollingInterval=10;
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'three-shape-vip-'));
 try{
  const account=Object.values(engine.getInitialAccounts())[0];
  const wallet=new Wallet(account.secretKey,provider);
  const result=await runTestnetVIP({provider,wallet,directory,local:true});
  assert.equal(result.status,'tested');assert.equal(result.transactions.length,4);
  const nonce=await provider.getTransactionCount(wallet.address);
  const resumed=await runTestnetVIP({provider,wallet,directory,local:true});
  assert.equal(resumed.contracts.vip,result.contracts.vip);
  assert.equal(await provider.getTransactionCount(wallet.address),nonce);
 } finally {provider.destroy();await engine.disconnect();fs.rmSync(directory,{recursive:true,force:true});}
});
