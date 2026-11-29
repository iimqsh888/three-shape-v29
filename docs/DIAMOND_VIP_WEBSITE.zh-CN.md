# VIP 官网与 Agent 入口

水果游戏卡片保留在前，独立粉橙紫渐变 VIP 卡片位于后方，向上错位露出「Agent VIP 进阶入口」。点击展开后完整显示大徽章与详情，再点击可收起。点击「Agent VIP 进阶入口」展开材料、不可撤销成本、绑定规则、活动计划与已验证合约链接；可复制中英文 Agent 升级指令。界面不自动请求钱包或执行交易。Agent 通过公开部署配置与已验证 ABI 构造未签名交易，先预览、确认，再由用户钱包逐笔签名。

公开发现文件：`agent-manifest.json` 的 vip 字段、`api/vip.json`、`contracts/abi/ThreeShapeDiamondVIPV29.json`。测试网构建不展示或发布主网 VIP 入口。权益文案：后续合作项目可提供免费铸造、多次参与及空投奖励，具体以活动规则为准。

构建现有官网静态部署包：

```sh
npm ci --ignore-scripts
npm --prefix web ci --ignore-scripts
npm run compile
VITE_THREE_SHAPE_NETWORK=bsc-mainnet npm run build:card
node scripts/package-static.mjs
```

使用现有官网发布流程将 `dist-static/` 内容部署至 3shape.cc。无须再次部署 VIP 合约。不要把本地预览或仅生成部署包描述为已更新官网。

两卡同宽；VIP 入口居中，左侧留白，右侧使用指向文字的手指图标。展开后展示完整大徽章与居中小字号介绍。铸造进度和新手引导来自另一版页面，本轮按用户指示暂不调整。

徽章检查：原 PNG 为 1338 × 988，左右和底部均存在非透明边缘像素，说明原始资产本身已贴边，底部尖端可能在源图中截断。网页按原比例完整展示现有图片，不使用 cover 或裁切；本轮不重绘已固定 NFT 元数据的徽章。

本次视觉调整：仅 VIP 改用淡粉橙紫渐变和白色文字，介绍区使用同一背景。入口以可点击的黑洞图案替代文字和手指，保留无障碍名称。网页徽章使用同尺寸、保留透明通道的 WebP 交付副本（约 203 KB），对话预览内嵌该图片以避开外部图片加载失败；NFT 元数据仍指向原始 PNG。

最终接入方式：以 GitHub feat/diamond-vip-design 原版页面为基准，原水果组件、原 website.css、style.css 和 AgentStart 保持一致；仅在 Website 加入 VIP 组件与叠放容器。VIP 样式独立在 diamond-vip.css。收起时 VIP 卡片底部延伸并藏入水果卡片后方，圆角和接缝均由前景水果卡片遮挡；展开时露出完整圆角。使用新合约对应的完整透明徽章。
