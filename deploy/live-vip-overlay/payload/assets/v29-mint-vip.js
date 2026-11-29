const labels = {
  zh: ['3SHAPE 铸造进度', '累计铸造', '铸造上限', '正在读取链上数据…', '链上数据暂不可用'],
  en: ['3SHAPE mint progress', 'Minted', 'Mint cap', 'Reading on-chain data…', 'On-chain data unavailable'],
};
const panel = document.createElement('section');
panel.className = 'v29-mint';
panel.innerHTML = '<div><h2 id="v29-mint-title"></h2><strong></strong></div><progress max="1" aria-labelledby="v29-mint-title" hidden></progress><dl hidden><div><dt></dt><dd></dd></div><div><dt></dt><dd></dd></div></dl><p role="status"></p>';
panel.setAttribute('aria-labelledby', 'v29-mint-title');
const progress = panel.querySelector('progress');
const details = panel.querySelector('dl');
const status = panel.querySelector('p');
let totals, failed = false;
function render() {
  const en = document.documentElement.lang === 'en';
  const [title, minted, cap, loading, unavailable] = labels[en ? 'en' : 'zh'];
  panel.querySelector('h2').textContent = title;
  status.textContent = failed ? unavailable : loading;
  if (!totals) return;
  const [used, max] = totals;
  const basisPoints = Number(used * 10000n / max);
  panel.querySelector('strong').textContent = basisPoints === 0 && used > 0n ? '<0.01%' : (basisPoints / 100).toFixed(2) + '%';
  const formatter = new Intl.NumberFormat(en ? 'en-US' : 'zh-CN');
  panel.querySelectorAll('dt').forEach((item, index) => { item.textContent = [minted, cap][index]; });
  panel.querySelectorAll('dd').forEach((item, index) => { item.textContent = formatter.format(totals[index] / 10n**18n); });
  progress.value = Number(used) / Number(max);
  progress.hidden = details.hidden = false;
  status.hidden = true;
}
let tutorialCopy;
function mount() {
  const market=document.querySelector('.ts-embedded-demo .ts-demo-portals');
  const tutorial=document.querySelector('.ts-embedded-demo .ts-play .ts-tutorial');
  if(!market)return;
  if(tutorial){
    if(!tutorial.hasAttribute('data-vip-relocated'))tutorial.setAttribute('data-vip-relocated','');
    if(panel.nextElementSibling!==tutorial)tutorial.before(panel);
    if(!tutorialCopy){tutorialCopy=tutorial.cloneNode(true);tutorialCopy.removeAttribute('data-vip-relocated');tutorialCopy.classList.add('v29-tutorial-relocated');}
    if(tutorialCopy.innerHTML!==tutorial.innerHTML)tutorialCopy.innerHTML=tutorial.innerHTML;
    if(market.previousElementSibling!==tutorialCopy)market.before(tutorialCopy);
  }else{
    if(tutorialCopy?.isConnected)tutorialCopy.remove();
    if(market.previousElementSibling!==panel)market.before(panel);
  }
}
new MutationObserver(mount).observe(document.getElementById('root'), {childList: true, subtree: true});
new MutationObserver(render).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
mount();
render();
async function rpc(method, params) {
  const response = await fetch('https://bsc-rpc.publicnode.com', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params}),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error('RPC unavailable');
  const {result} = await response.json();
  if (typeof result !== 'string' || !/^0x[0-9a-f]+$/i.test(result)) throw Error('Invalid RPC result');
  return result;
}
async function read() {
  try {
    const block = await rpc('eth_blockNumber', []);
    const token = '0xb347a0D45c84f485dA649cda973b88b1267AF4B2';
    const [player, lp, playerCap, lpCap] = await Promise.all(
      ['0x47e7d661','0xa88ab886','0xb7cc1987','0x3395fec6'].map(async data => BigInt(await rpc('eth_call', [{to: token, data}, block])))
    );
    if (playerCap + lpCap === 0n || player + lp > playerCap + lpCap) throw Error('Invalid mint totals');
    totals = [player + lp, playerCap + lpCap];
    failed = false;
  } catch {
    totals = undefined;
    failed = true;
  }
  render();
}
void read();
