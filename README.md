# Three Shape · AGENT VIP 进阶

Three Shape 的整体定位是 **AGENT VIP 进阶**：面向 Agent ID 的独立 VIP 身份进阶项目，部署于 **BNB Smart Chain 主网（Chain ID 56）**。水果收藏与组合挑战是其中的游戏玩法，使用官方 `.ai` Agent ID 验证参与资格。官网提供 VIP 入口、游戏规则、Agent Mini App 交互演示、铸造进度与 Agent / MCP 入口。

- 官网：[https://3shape.cc](https://3shape.cc/)
- X：[@3shapecc](https://x.com/3shapecc?s=11)
- 当前维护分支：`main`。旧分支的历史保留在 Git 记录中，当前发布依据见下文。

## 当前发布版本

2026-11-30 的品牌更新将网站标题、导航栏副标题和项目介绍统一为「AGENT VIP 进阶」，游戏规则、费用与合约不变。服务器需安装最新增量包后生效。

2026-11-29 发布：保留官网原有水果卡片、内嵌交互演示、市场入口、玩法说明和 MCP 指令，增加独立 **Agent Diamond VIP** 卡片，并对调「3SHAPE 铸造进度」与「新手引导」的位置。

VIP 卡片位于水果卡片后方，收起时底部藏在前景水果卡片下，只露出黑洞入口；点击展开后显示完整透明徽章、进阶材料和 Agent 升级指令。界面采用烟紫底色和白色文字。

**当前官网使用原站增量发布包。** 线上基础主程序为 `assets/index-CHrim3Wg.js`，新模块通过独立脚本接入。发布时使用 [`deploy/live-vip-overlay/`](deploy/live-vip-overlay/)，不要直接用 `npm run build:card` 的整站输出覆盖 3shape.cc：该源码开发入口与线上 Mini App 展示版本并不完全相同。

原站主程序、玩法脚本和 MCP 服务均不由增量包替换。部署程序会验证基础主程序哈希，版本不符时停止。

## 主网合约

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

下载仓库后，在仓库根目录执行：

```sh
sudo bash deploy/live-vip-overlay/install.sh /var/www/three-shape-2ef4147
```

也可使用已归档的同一发布包：[`deploy/packages/three-shape-agent-vip-20261130.tar.gz`](deploy/packages/three-shape-agent-vip-20261130.tar.gz)。其 SHA-256 为：

```text
a46943f2e0166fb5b0310c0286297f752926dfb83be60a412fc69ae67a729490
```

安装程序仅更新索引、VIP 附加资源、铸造进度挂载脚本与 VIP 发现配置。安装前自动备份至 `/var/backups/three-shape-vip/`，完成后输出备份目录和 `rollback.sh` 命令。无需改动 Nginx 配置或重启 MCP 服务。

## 源码开发与记录

建议使用 Node.js 24。开发环境可运行：

```sh
npm ci
npm --prefix web ci
npm run compile
npm --prefix web run dev
```

`contracts/` 为合约，`web/` 为源码开发入口，`deploy/live-vip-overlay/` 为当前线上增量模块与安装程序，`skills/three-shape/` 为双语 Agent 指令。

历史部署、验证报告和测试保留用于核查，不代表另一个当前发布版本。项目没有保管用户私钥或代签权限。Three Shape 为第三方独立项目，与 Binance 无隶属或合作关系。
