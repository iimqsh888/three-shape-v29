# V2.9 Agent 钻石 VIP 扩展

状态：独立模块已部署 BSC 主网；BscScan 已相似匹配源码，部署参数与字节码已独立核对。合约 `0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5`；记录见 `deployments/diamond-vip-mainnet-replacement/`。官网 VIP 卡片与 Agent 指令接入已实现，发布状态需另行核对。

## 最终规则

- 沿用 V2.9，不发行新币，不修改旧游戏合约。
- 消耗 3 个不同 tokenId 的普通水果（kind 1–8，可不同种，排除 Star）。
- 消耗 100,000,000 枚已有 3SHAPE（18 位精度）。
- 两种资产均转入固定黑洞 0x000000000000000000000000000000000000dEaD。
- 转入黑洞不等于合约销毁：旧 NFT 仍存在，ERC20 totalSupply 不减少。
- VIP tokenId 就是绑定的 Agent ID；升级时验证官方 Registry.ownerOf(agentId)。
- 每个 Agent ID 只能升级一次，VIP 不可转让、交易、授权、解绑或销毁。
- 无管理员授予、改价、提取或合约升级接口。
- 项目可查询 isDiamond(agentId)，各活动独立管理领取次数和权益规则。
- 不自动继承或修改旧游戏奖励，不保证合作项目奖励。

## 接入依据与操作

旧 NFT 的 burnMatch 只允许旧游戏调用，新模块通过已有 transferFrom 转入黑洞。
旧代币无公开销毁方法，采用 SafeERC20.safeTransferFrom 转入黑洞。
BSC 主网上构造器固定校验现有 Registry、NFT 和代币地址；依赖不可修改。
其他链允许本地测试依赖；全部依赖须有合约代码。

1. 按需授权 VIP 合约转移三个水果和恰好 1 亿 3SHAPE。
2. 调用 upgrade(agentId, [fruitId1, fruitId2, fruitId3])。
3. 验证身份、未升级、不同材料、类型与所有权。
4. 记录状态、转移代币与水果、安全铸造 VIP，并发出 DiamondUpgraded 事件。
5. 任一步失败，整笔交易回滚；授权交易单独执行。

NFT 元数据含等级、Agent ID 和部署时固定的图片 URI，无图片替换入口。
正式部署须提供实际徽章的长期可用 URI，测试值 ipfs://badge 不能用于正式部署。
第三方钱包或官方 Agent 页是否显示扩展身份，取决于对方支持。

## 验证与上线边界

执行 npm run test:vip，独立编译新模块和旧材料合约，不覆盖旧主网编译产物。
测试覆盖精确费用、错误身份、重复或错误材料、授权失败及整笔回滚、重复升级、
转移限制、元数据与不存在的 VIP。测试使用本地依赖，不等于主网验证或审计。

上线前还需正式徽章 URI、真实依赖分叉验证、部署产物及源码核验、官网与 MCP 接入。
主网分叉检查见 `reports/diamond-vip-mainnet-fork.json`。官网通过独立卡片和 Agent 指令发现接入；不修改原游戏合约。
