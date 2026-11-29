# VIP 官网与 Agent 入口

水果游戏卡片下方叠放独立深绿金色 VIP 卡片，使用正式钻石图片。点击「Agent VIP 进阶入口」展开材料、不可撤销成本、绑定规则、活动计划与已验证合约链接；可复制中英文 Agent 升级指令。界面不自动请求钱包或执行交易。Agent 通过公开部署配置与已验证 ABI 构造未签名交易，先预览、确认，再由用户钱包逐笔签名。

公开发现文件：`agent-manifest.json` 的 vip 字段、`api/vip.json`、`contracts/abi/ThreeShapeDiamondVIPV29.json`。测试网构建不展示或发布主网 VIP 入口。未来空投、铸造奖励作为活动计划展示，不作当前合约收益保证。

构建现有官网静态部署包：

```sh
npm ci --ignore-scripts
npm --prefix web ci --ignore-scripts
npm run compile
VITE_THREE_SHAPE_NETWORK=bsc-mainnet npm run build:card
node scripts/package-static.mjs
```

使用现有官网发布流程将 `dist-static/` 内容部署至 3shape.cc。无须再次部署 VIP 合约。不要把本地预览或仅生成部署包描述为已更新官网。
