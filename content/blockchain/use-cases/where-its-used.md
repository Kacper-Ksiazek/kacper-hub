---
title: Where blockchain is used
type: note
description: A survey of where blockchains do real work (payments, stablecoins, DeFi, tokenization) and where the idea is niche or mostly marketing.
tags: [blockchain, defi, stablecoins, nft, tokenization, supply-chain]
created: 2026-11-14
updated: 2026-11-14
order: 1
related: [smart-contracts, blockchain-vs-cryptocurrency, do-you-need-a-blockchain]
references:
  - title: Decentralized finance (DeFi)
    url: https://ethereum.org/en/defi/
    kind: docs
  - title: Stablecoins
    url: https://ethereum.org/en/stablecoins/
    kind: docs
  - title: Non-fungible tokens (NFTs)
    url: https://ethereum.org/en/nft/
    kind: docs
  - title: Oracles
    url: https://ethereum.org/en/developers/docs/oracles/
    kind: docs
  - title: Decentralized autonomous organizations (DAOs)
    url: https://ethereum.org/en/dao/
    kind: docs
  - title: Bitcoin, a peer-to-peer electronic cash system
    url: https://bitcoin.org/bitcoin.pdf
    kind: paper
---

Every use of a blockchain rests on the same two things: a shared ledger that no single party controls, and rules (often a program) that everyone can check. This note goes through the main claimed uses and asks the same three questions for each. What does the chain contribute, what is a concrete example, and does it hold up in practice. The cryptocurrency side of the picture is in [[blockchain-vs-cryptocurrency]]. The programs behind most of these uses are in [[smart-contracts]].

## Payments and value transfer

A chain moves value between two accounts without a bank in the middle. The sender signs a transaction, the network orders it, and the receiver owns the funds once it is final.

### Bitcoin as settlement and store of value

Bitcoin is slow and expensive for coffee, because it handles about 7 transactions per second. What it does well is final settlement of large amounts between parties who have no shared bank. Many holders treat it as a store of value instead of a payment method. Verdict: works for that narrow job.

### Cross-border transfers

A transfer across borders normally passes through several correspondent banks, each adding a fee and a delay. A chain transfer skips them, but both ends still need a way to turn the token into local money. The cost moves to the on and off ramps. Verdict: works where those ramps are cheap, otherwise niche.

### Stablecoins

A stablecoin is a token that the issuer promises to redeem at a fixed rate to a currency, usually the dollar. *USDC* and *USDT* are the large ones. The chain gives a dollar balance that moves at any hour, settles in minutes or less, and can be held by a program (a [[smart-contracts|smart contract]]) as well as by a person. Stablecoins are probably the largest practical use of public chains today, mostly as dollar rails and as the trading currency inside DeFi. The trust sits with the issuer: the reserves, the redemption promise, and the ability to freeze addresses are all off-chain. Verdict: works, with a centralized issuer.

## DeFi

DeFi (decentralized finance) is a set of smart contracts that offer trading and lending with no operator holding the funds. Users interact with the contract directly from their wallet.

### Decentralized exchanges and the constant product pool

A decentralized exchange (*DEX*) built on an automated market maker (*AMM*) has no order book. A contract holds a pool of two tokens, X and Y, and prices trades from the pool's own balances. Uniswap's classic pool keeps the product of the two balances constant:

```ts
// Constant product rule: x * y = k
function swapXForY(x: number, y: number, xIn: number): { yOut: number; newX: number; newY: number } {
  const k = x * y;
  const newX = x + xIn;
  const newY = k / newX;
  return { yOut: y - newY, newX, newY };
}
```

The function is the pricing rule of the pool. Take a hypothetical pool with 100 X and 1000 Y, so `k` is 100000 and the spot price is 10 Y per X. A trader sells 10 X into the pool.

- The pool now holds 110 X, and `newY` is 100000 / 110, about 909.09.
- The pool pays out about 90.91 Y for 10 X, an average of 9.09 Y per X, below the starting spot price of 10.
- The pool now prices X at about 8.26 Y per X (909.09 / 110), so the price moved against the seller.

The gap between the average price and the spot price is slippage, and it grows with trade size relative to the pool. Liquidity providers deposit both tokens and earn a fee on each swap. Real pools add that fee to the formula and cover more cases, so this is the shape of the mechanism rather than the exact contract. Verdict: works, and it is the best-established DeFi product.

### Lending with overcollateralization

A lending protocol lets a user deposit a token as collateral and borrow another. There is no credit check, so the loan is worth less than the collateral, for example borrowing 100 against 150. If the collateral value falls close to the loan, anyone can trigger a liquidation: the contract sells part of the collateral to repay the loan, and the liquidator earns a bonus. Verdict: works, mostly for traders who want leverage or cash without selling.

### Risks

- Smart contract bugs. The contract holds the funds, and a flaw in the code can be exploited by anyone. Contracts are hard to change after deployment.
- Oracle manipulation. A lending contract needs an outside price. If that price can be pushed briefly, for example from a thin pool, an attacker can borrow against a false value. See the oracle problem below.
- Liquidations. A fast price drop liquidates many positions at once, and a congested network can delay the transactions that would have saved them.

## Tokenization of assets

Tokenization puts a record of a real-world asset (a fund share, a treasury bill) on a chain as a token. The chain tracks who holds it, and a transfer is a transaction. Large asset managers have launched tokenized funds and treasury products, and the pitch is faster settlement and holdings that can move at any hour.

The token is a claim, and the law behind the claim stays off-chain. Who may hold it, how the issuer is regulated, and what a court does with a disputed transfer are decided by securities rules, not by the chain. Many of these products restrict transfers to approved holders. Verdict: real and growing, but it is a settlement technology for regulated assets, not a replacement for the regulation.

## NFTs and digital ownership

A non-fungible token (*NFT*) is an entry in a contract that says "token id 4021 is owned by this address". That is all it proves. The picture or file is usually stored elsewhere, and the token holds a link to it. If the link breaks, the owner still owns a record that points to nothing. The record does not give copyright or any legal right unless a separate agreement does.

The ownership record is useful for tickets, game items, and memberships where the holder needs to prove something to a program. Most of the market, though, was speculation on collectibles. Verdict: a sound primitive, mostly speculative in practice.

## Supply chain and provenance

The pitch: every handoff of a product is recorded on a shared chain, so a buyer can trace it back to its origin. The chain keeps the record from being edited later. It cannot check that the record was true when it was written.

### The oracle problem

A false input stays false on the chain, which is the oracle problem, covered in [[do-you-need-a-blockchain]].

TradeLens, a shipping platform built by *IBM* and Maersk, announced its shutdown in 2022. A common explanation is that competing carriers did not want to depend on a platform run by one of them. Many other supply chain pilots were dropped for similar reasons. Verdict: mostly marketing, with narrow exceptions where the data is born digital.

## Other uses

- Timestamping and notarization. A hash of a document is placed in a transaction, which proves the document existed at that time without revealing it. This needs almost no throughput, so it is cheap and sound. Verdict: works, niche.
- Identity credentials. A holder keeps signed credentials in a wallet and shows proof to a verifier. The chain mainly serves as a public registry of issuer keys, and the credential itself usually stays off-chain. Verdict: early.
- *DAO* governance. A decentralized autonomous organization (*DAO*) holds funds in a contract and spends them when token holders vote. The rules are enforced by code, but the voting power often concentrates in a few wallets, and low turnout is common. Verdict: works as a treasury tool, mixed as governance.

## Summary

| Use case | What the chain contributes | Verdict |
| --- | --- | --- |
| Bitcoin as settlement | Final settlement with no common bank | Works, narrow |
| Cross-border transfers | Skips correspondent banks | Works where ramps are cheap |
| Stablecoins | Dollar balances that move at any hour and that programs can hold | Works, issuer is centralized |
| DeFi exchanges | Pricing and custody in a public contract | Works |
| DeFi lending | Collateral rules enforced by code | Works, with real risks |
| Tokenized assets | Shared ownership record and fast settlement | Growing, regulation decides |
| *NFT* | Ownership record of an id | Mostly speculative |
| Supply chain | Tamper-evident record after entry | Mostly marketing |
| Timestamping | Cheap proof of existence | Works, niche |
| Identity | Public registry of issuer keys | Early |
| *DAO* | Rules and treasury enforced by code | Mixed |

The pattern is clear. A chain does well where the asset is born on the chain (tokens, stablecoins, DeFi positions) and poorly where it must vouch for the outside world. Whether a given project needs a chain at all is the question of [[do-you-need-a-blockchain]].
