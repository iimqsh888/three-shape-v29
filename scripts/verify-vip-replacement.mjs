import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const directory='deployments/diamond-vip-mainnet-replacement';
console.log('Ready for explorer API key on stdin (input hidden).');
const key=fs.readFileSync(0,'utf8').trim();
const input=fs.readFileSync(directory+'/standard-input.json','utf8');
const constructorArguments=JSON.parse(fs.readFileSync(directory+'/signing-plan.json')).constructorArguments;
const {AbiCoder}=await import('ethers');
const encoded=AbiCoder.defaultAbiCoder().encode(['address','address','address','string'],constructorArguments).slice(2);
function call(action,fields={},post=false){
 const body=new URLSearchParams({apikey:key,module:'contract',action,...fields}).toString();
 const args=['-fsS','--max-time','45',...(post?['-H','Content-Type: application/x-www-form-urlencoded','--data-binary','@-']:['--get','--data-urlencode','apikey@-','--data','module=contract','--data','action='+action,...Object.entries(fields).flatMap(([k,v])=>['--data-urlencode',k+'='+v])]),'https://api.etherscan.io/v2/api?chainid=56'];
 const r=spawnSync('curl',args,{input:post?body:key,encoding:'utf8',maxBuffer:8000000});if(r.status!==0)throw Error('Explorer HTTP request failed');
 return JSON.parse(r.stdout);
}
const existing=fs.existsSync(directory+'/source-verification.json')?JSON.parse(fs.readFileSync(directory+'/source-verification.json')):null;
const submission=existing?.submission??call('verifysourcecode',{contractaddress:'0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5',sourceCode:input,codeformat:'solidity-standard-json-input',contractname:'contracts/ThreeShapeDiamondVIPV29.sol:ThreeShapeDiamondVIPV29',compilerversion:'v0.8.24+commit.e11b9ed9',constructorArguements:encoded},true);
let result={chainId:56,address:'0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5',submission,checkedAt:new Date().toISOString()};
if(existing?.verificationStatus){result.verificationStatus=existing.verificationStatus;}else if(submission.status==='1'){
 for(let i=0;i<10;i++){const status=call('checkverifystatus',{guid:submission.result});result.verificationStatus=status;if(!/pending|queue/i.test(status.result))break;await new Promise(r=>setTimeout(r,3000));}
}
const response=call('getsourcecode',{address:result.address});
if(response.status==='1'&&Array.isArray(response.result)){
 const row=response.result[0];let text=row.SourceCode;if(text.startsWith('{{'))text=text.slice(1,-1);
 const published=JSON.parse(text),expected=JSON.parse(input);
 const differing=Object.keys(expected.sources).filter(k=>expected.sources[k].content!==published.sources?.[k]?.content);
 const exact=differing.length===0&&Object.keys(expected.sources).length===Object.keys(published.sources??{}).length&&row.CompilerVersion==='v0.8.24+commit.e11b9ed9'&&row.ContractName==='ThreeShapeDiamondVIPV29';
 result.constructorArgumentsMatch=row.ConstructorArguments?.toLowerCase()===encoded.toLowerCase();result.similarMatch=row.SimilarMatch??null;result.differingSourceFiles=differing;
 result.sourceContentConfirmed=exact;result.exactSourceConfirmed=exact&&result.constructorArgumentsMatch&&!result.similarMatch;result.verificationType=result.similarMatch?'similar-match':'exact-match';result.contractName=row.ContractName;result.compilerVersion=row.CompilerVersion;
 if(exact){fs.writeFileSync(directory+'/verified-abi.json',JSON.stringify(JSON.parse(row.ABI),null,2)+'\n');}
}else result.sourceLookup={status:response.status,message:response.result};
fs.writeFileSync(directory+'/source-verification.json' ,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
