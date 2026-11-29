# Diamond VIP image QA

Selected original: user-uploaded 10.PNG, copied unchanged to web/public/assets/vip/diamond-vip.png.
SHA-256 and alpha statistics: alpha-report.json. Original size: 1338 × 988, 3,893,507 bytes.

- Chromium headless decoded all 14 image instances on light/dark backgrounds, including widths 24, 32, 48, 64, 128 and 256 CSS pixels. See browser-report.json and preview.png.
- Visual inspection: transparency works on both backgrounds; at 24px fine gem detail is hard to read. Prefer 32–48px with a text label beside Agent names.
- npm run test:vip passed both EVM tests. The first test now reads the actual PNG through the image URI obtained from freshly minted local NFT metadata and asserts HTTP status, MIME type and exact bytes.
- The image URL in this test is a temporary localhost HTTP server. This does not verify IPFS, production hosting, third-party wallets or the official Agent ID interface.
- Source PNG is retained without editing. Production delivery may use optimized derivatives later; public durable hosting is still required before deployment.
- No production deployment or mainnet transactions were performed.
