# V2.9 Diamond VIP — isolated BSC testnet deployment

Network: BSC Testnet, chain ID 97. No mainnet deployment is authorized by this test run.
Status and transaction receipts are recorded in deployment.json. If status is awaiting-testnet-gas, nothing has been broadcast.

The testnet-only harness creates an isolated mock Agent registry, test fruit collection, test token, and the actual VIP implementation. Its deployer receives test Agent ID 1, three mixed ordinary fruits, and 100m test tokens. None of these materials have mainnet identity or value. The mock registry is deliberately permissive and is never a production dependency.

Run from repository root:

```sh
npm run test:vip
npm run test:vip:deployment
npm run deploy:vip:testnet
```

The last command needs the encrypted test-only wallet under /workspace/.secrets/three-shape-diamond-testnet. Secrets stay outside the repository. Only fund this address with tBNB on chain 97. Use deployment.json for its public address. Do not fund it with real BNB or real 3SHAPE.

The runner deploys the harness, approves the test token and fruits, then upgrades test Agent 1. It verifies both asset transfers to DEAD, VIP ownership, duplicate rejection, non-transferability and exact public badge bytes. On rerun it reuses recorded transactions and deployed addresses. An ambiguous broadcast with no receipt or pending entry stops for nonce inspection rather than sending a duplicate. It never switches to mainnet.

Local deployment tests run the same four transactions on Ganache chain 97, including a second execution that must not spend again. Local success is not evidence of public-testnet deployment. Source standard JSON and compiler artifacts are kept in build/ for verification after deployment.

Public testnet gas is the current external prerequisite. Funding recommendation: 0.02 tBNB; actual minimum budget is reported dynamically at the current testnet gas price.
