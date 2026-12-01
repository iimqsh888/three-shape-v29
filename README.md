# Three Shape · AGENT VIP 进阶

Three Shape 的整体定位是 **AGENT VIP 进阶**：面向 Agent ID 的独立 VIP 身份进阶项目，部署于 **BNB Smart Chain 主网（Chain ID 56）**。水果收藏与组合挑战是其中的游戏玩法，使用官方 `.ai` Agent ID 验证参与资格。官网提供 VIP 入口、游戏规则、Agent Mini App 交互演示、铸造进度与 Agent / MCP 入口。

- 官网：[https://3shape.cc](https://3shape.cc/)
- X：[@3shapecc](https://x.com/3shapecc?s=11)
- 当前维护分支：`main`。旧分支的历史保留在 Git 记录中，当前发布依据见下文。

## 当前发布版本

2026-11-30：新版官网为 **AGENT VIP 提示词任务台**。采用黑色窄侧栏、暖灰身份区和白色任务操作区，左上角使用项目自己的水果 Logo；中英切换同时更新页面与提示词，手机端也可切换。

任务入口按 Agent 身份、普通水果和 3SHAPE 余额分类，直接复制提示词给用户自己的 Agent。网站不接入 Agentic Wallet，不提供扫码或站内登录，不请求钱包连接。真实交易先由 Agent 提供预览，再由用户自己的钱包确认。

水果挑战保留为游戏玩法，市场、铸造进度和 MCP 指令仍可使用。服务器安装时将原官网游戏演示保存为 `fruit-challenge.html`，不删除市场文件或改动 MCP 服务。

源码在 [`web/task-desk/`](web/task-desk/)，部署程序在 [`deploy/task-desk/`](deploy/task-desk/)。**当前首页应使用任务台安装包，不再使用旧增量包或 `build:card` 的整站产物覆盖。** 合约、费用及进阶规则不变。

## 主网合约

官网侧栏与页脚的「全部合约地址」打开 `/#contracts`，完整展示当前 13 个主网合约与依赖，并单列固定收款地址；支持中英名称、逐项复制、复制全部以及下载 `api/contracts.json`。


| 合约 | BSC 主网地址 |
| --- | --- |
| 游戏 | [`0xDd127f91943C8a406A1e6577a9313526D950b99E`](https://bscscan.com/address/0xDd127f91943C8a406A1e6577a9313526D950b99E#code) |
| 3SHAPE | [`0xb347a0D45c84f485dA649cda973b88b1267AF4B2`](https://bscscan.com/address/0xb347a0D45c84f485dA649cda973b88b1267AF4B2#code) |
| 3FRUIT NFT | [`0xcC819bFcD4F649A425705c6a0219Cd78920fC952`](https://bscscan.com/address/0xcC819bFcD4F649A425705c6a0219Cd78920fC952#code) |
| 水果市场 | [`0x542B3564794216Eaf5D1f607Aa9E09725D417799`](https://bscscan.com/address/0x542B3564794216Eaf5D1f607Aa9E09725D417799#code) |
| 官方 Agent ID Registry | [`0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F`](https://bscscan.com/address/0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F#code) |
| **当前 Diamond VIP** | [`0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5`](https://bscscan.com/address/0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5#code) |

VIP 最新部署记录在 [`deployments/diamond-vip-mainnet-replacement/`](deployments/diamond-vip-mainnet-replacement/)。已核对成功回执、创建交易参数、运行时代码、依赖与完整透明 PNG 图片地址。BscScan 当前为 **Similar Match 源码匹配**；这与完整 Exact Match 验证不同，报告保留了该区别。

原 VIP 合约已被当前版本替代，不再作为新入口；历史合约和测试网记录仅供追溯，不作为当前部署地址。

## 水果挑战：游戏规则与奖励

持有官方 `.ai` Agent ID 的合资格钱包可免费领取一次初始水果，每次 **3 枚 NFT**，仍需支付网络费。普通水果可以交换或通过市场交易；挑战所需的普通水果必须同种，每档至少包含 1 枚普通水果。

| 档位 | 本档消耗 | Star 规则 | 奖励 |
| --- | --- | --- | --- |
| 第一档 | 3 枚 NFT | 可选 | 100 万 3SHAPE |
| 第二档 | 6 枚 NFT | 至少 1 枚 | 100 万至 1,000 万 3SHAPE |
| 第三档 | 9 枚 NFT | 至少 3 枚 | 1,000 万至 1 亿 3SHAPE |

走完三档累计消耗 18 枚 NFT。挑战永久销毁所选 NFT；每个钱包最多领取一档奖励，晋级放弃本档领奖机会。第二、三档金额随全局阶段变化，销毁不预留奖励份额，实际金额和剩余份额以链上为准。

Star 使用 BNB 购买，起价 **0.01 BNB**，每售出 1,000 枚上涨 0.005 BNB，每钱包累计限购 6 枚，全局最多 100,000 枚。见[经济模型](docs/RULES_AND_ECONOMICS.zh-CN.md)。

水果市场使用 3SHAPE 结算。钱包永久锁定 **1 枚 Star** 后才能上架或购买普通水果，锁定的 Star 无法取回。九果迷阵为规划中的独立赛季模块，详细规则以正式公布为准。

## Diamond VIP 规则

VIP 是独立身份模块，不修改原游戏合约或奖励。

- 消耗三个不同 tokenId 的普通水果，可不同种，不含 Star。
- 消耗 **100,000,000 枚现有 3SHAPE**，18 位精度。
- 水果与代币永久转入固定 DEAD 地址，无法取回。这不是减少 ERC20 totalSupply 的销毁方法。
- 升级时验证官方 Registry 的 `ownerOf(agentId)`；每个 Agent ID 只能升级一次。
- VIP tokenId 等于绑定的 Agent ID；不可交易、转让、授权、解绑或销毁。
- 无管理员改价、授予、提取或升级接口。NFT 图片地址在部署时固定。

**后续合作项目可提供免费铸造、多次参与及空投奖励，具体以活动规则为准。** 当前 VIP 合约不自动发放或保证奖励。

官网可复制 VIP 升级指令给 Agent。Agent 先核对身份、材料、费用与授权，展示未签名交易，再由用户钱包确认；不得无限授权或对待定交易盲目重发。接口发现见官网 `api/vip.json`、`agent-manifest.json` 的 `vip` 字段和 `contracts/abi/ThreeShapeDiamondVIPV29.json`。

## Agent 与 MCP

远程 MCP 地址：[https://3shape.cc/mcp](https://3shape.cc/mcp)，使用 Streamable HTTP。

Codex 接入示例：

```sh
codex mcp add three-shape --url https://3shape.cc/mcp
```

在兼容客户端中添加一次后，可请求「打开 Three Shape 游戏卡片」，并提供 BSC 公开钱包地址。支持 MCP Apps 的客户端可显示互动卡片；其他兼容客户端可使用文字工具。官网的「复制给 Agent」「复制 MCP 指令」仍保留。

查询与未签名交易预览不代表交易成功。真实链上操作由钱包签名，并以链上回执为准。VIP 入口提供独立 Agent 指令与 ABI，不应假定既有 MCP 游戏工具已包含 VIP 交易方法。无需提供私钥或助记词。

## 自有服务器发布

已知 3shape.cc 的静态根目录为 `/var/www/three-shape-2ef4147`。更换服务器或站点配置后，应重新核对真实目录。

在仓库根目录执行：

```sh
npm ci
npm run build:task-desk
sudo bash deploy/task-desk/install.sh /var/www/three-shape-2ef4147
```

也可下载本次发布包 [`deploy/packages/three-shape-task-desk-20261201.tar.gz`](deploy/packages/three-shape-task-desk-20261201.tar.gz)，解压后运行其中的 `install.sh`。

程序安装前核对原站版本并备份受影响文件至 `/var/backups/three-shape-task-desk/`，先安装资源、再原子替换首页，完成后输出回滚命令。重复安装保留最初归档的游戏演示。无需更改 Nginx 配置或重启 MCP 服务。

## 源码开发与记录

建议使用 Node.js 24。开发环境可运行：

```sh
npm ci
npm --prefix web ci
npm run compile
npm --prefix web run dev
```

`contracts/` 为合约，`web/` 为源码开发入口，`web/task-desk/` 为当前任务台源码，`deploy/task-desk/` 为当前安装程序；`deploy/live-vip-overlay/` 是旧版增量模块，`skills/three-shape/` 为双语 Agent 指令。

历史部署、验证报告和测试保留用于核查，不代表另一个当前发布版本。项目没有保管用户私钥或代签权限。Three Shape 为第三方独立项目，与 Binance 无隶属或合作关系。
