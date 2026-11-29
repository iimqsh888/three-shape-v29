# Diamond VIP — replacement BSC mainnet deployment

Address: 0xae0F1b41C93a4c2BE12f41a9a2e3BA05d3fb6CC5
Transaction: 0xbe123ebc8d18ce07069d1abfff2dc97e711a593fcfd68ecddf559d0a7be530cc
Block: 136467734. Chain: 56. Nonce: 25. Fee: 0.00010339545 BNB.

The user signed the deployment in their wallet. Receipt status, creation input, runtime hash, immutable dependencies, upgrade cost, DEAD destination and complete transparent badge URI were independently checked against the saved signing plan. No tests or additional mainnet transactions were run for this deployment.

BscScan returned Already Verified, with SimilarMatch pointing to the previous VIP contract. Published source contents and compiler match the saved Standard JSON, and ABI is exported. This is a **similar source match**, not a confirmed exact-match explorer verification; BscScan's returned constructor arguments differ/are absent. Actual constructor arguments were independently confirmed against the successful creation transaction. Reports retain this distinction. Standard JSON and constructor arguments are provided for an exact-match verification request if the explorer supports promotion.

The old deployment remains in deployments/diamond-vip-mainnet as historical evidence. Frontend and Agent discovery now select this replacement address; updating those sources does not itself publish 3shape.cc. Existing main game contracts remain unchanged. API keys are not saved in this repository.
