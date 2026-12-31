# TrustNews

[![Language](https://img.shields.io/badge/language-Node.js-blue)](https://nodejs.org/)
[![Stack](https://img.shields.io/badge/stack-BigchainDB%20%C2%B7%20ZoKrates%20%C2%B7%20ScraperJS-informational)](https://github.com/PirvuDanielCatalin/TrustNews)
[![Node.js](https://img.shields.io/badge/node.js-22%2B-brightgreen)](https://nodejs.org/)

**TrustNews** is a research application for combating false news. It extracts news articles, generates a
[zk-SNARK](https://en.wikipedia.org/wiki/ZK-SNARK) proof that each article came from a trusted news platform
(without revealing which one), and anchors the article together with that proof on a
[BigchainDB](https://bigchaindb.com/) blockchain ledger.

> Originally the reference implementation of the 2021 University of Bucharest bachelor thesis
> *TrustNews - Aplicație blockchain pentru combaterea știrilor false*. The original thesis (in Romanian) is
> archived in [`.Docs/`](./.Docs) with pre-built PDFs in [`.Docs/.Extra/`](./.Docs/.Extra).
>
> **Modernized to 2026 standards**: Updated dependencies, Node.js 22 compatibility, environment-based configuration, and security hardening.

## How it works

```
┌──────────────┐    ┌──────────────────┐    ┌──────────────────────┐    ┌────────────────┐
│   ScraperJS  │    │     ZoKrates     │    │      BigchainDB      │    │   Verification │
│  (BBC news)  │──▶ │  zk-SNARK proof  │──▶ │  CREATE transaction  │──▶ │ (check + prove)│
└──────────────┘    └──────────────────┘    └──────────────────────┘    └────────────────┘
```

1. **Scrape** — a random article from the BBC technology page is fetched and its text extracted.
2. **Prove** — each trusted news platform is assigned a distinct prime. The circuit checks that the chosen
   platform's prime divides the product of all primes. The *product* is public; the *chosen prime* is a
   private witness, so the proof certifies "this news came from a trusted platform" without revealing which.
3. **Anchor** — the article (title, content, datetime, zk-proof) is committed to BigchainDB as a CREATE
   transaction signed by the extractor's Ed25519 keypair.
4. **Verify** — the proof is verified against the verification key, and the transaction is fetched back from
   the chain to confirm it was recorded.

The extractor loop repeats every 30 seconds.

## Repository layout

```
├── MainProgram.js                      Orchestrator (scrape → prove → anchor → verify, every 30 s)
├── ScraperJS/Scraper.js                Static scraper for BBC technology news
├── ZoKratesCLI/
│   ├── GenerateProof.js                Runs `zokrates compute-witness` / `generate-proof`
│   ├── VerifyProof.js                  Runs `zokrates verify`
│   ├── PublicInfo/                     Compiled circuit, ABI, Groth16 proving/verification keys
│   └── GeneratedInfo/                  Runtime artifacts (gitignored, regenerated each run)
├── BigchainDBSingleNode/
│   ├── CreateNode.sh                   Docker: start the all-in-one BigchainDB node
│   ├── GenerateNodeKeys.js             Generates the extractor's Ed25519 keypair
│   ├── Transactions.js                 CREATE / TRANSFER transaction helpers
│   ├── CheckTransaction.js             Fetches a transaction from the chain
│   ├── Keys/                           Key material (gitignored, generated locally)
│   └── Tendermint/                     Stock node config (validator keys are auto-generated, gitignored)
├── .Docs/                              Archived thesis (LaTeX source + PDFs)
├── .github/workflows/ci.yml           CI: syntax check, install, security audit
├── .env.example                        Environment configuration template
├── .gitignore                          Git ignore patterns for secrets
└── package.json
```

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) | ≥ 22 | |
| [Docker](https://www.docker.com/) | latest | runs the BigchainDB all-in-one node |
| [ZoKrates](https://github.com/Zokrates/ZoKrates#installation) | release `2.1.0` or newer | the precompiled circuit and keys in `ZoKratesCLI/PublicInfo/` are already included, so you only need the CLI |

## Quick start

```bash
# 1. Install dependencies
npm ci

# 2. Start a local BigchainDB node (first start can take a couple of minutes)
npm run create-node

# 3. Generate the extractor's keypair (written to BigchainDBSingleNode/Keys/node_keys.json)
npm run generate-keys

# 4. Run the extractor loop
npm start
```

Configuration: the BigchainDB endpoint defaults to `http://localhost:39984/api/v1/`. To configure
different settings, copy `.env.example` to `.env` and edit:

```bash
cp .env.example .env
# Edit .env with your settings
```

Stopping: press `Ctrl + C` in the terminal, or `docker stop bigchaindbnode1` for the node.

## Security

### Key Management
- All key material (extractor Ed25519 keypair, Tendermint validator/node keys) is **gitignored** and generated locally
- Example files are provided in `BigchainDBSingleNode/Keys/node_keys.example.json`
- Always generate new keypairs for production deployments

### Secrets in Version Control
No sensitive credentials exist in the repository. The `.gitignore` properly excludes:
- `.env` and `.env.example` environment files
- `BigchainDBSingleNode/Keys/` (actual key material)
- `BigchainDBSingleNode/Tendermint/tendermint/config/priv_validator.json`
- `BigchainDBSingleNode/Tendermint/tendermint/config/node_key.json`
- `.CompressedApp/` (binary snapshots)

### Production Deployment Notes
- The BigchainDB instance is a throwaway single-node test chain
- Any key pair committed to public history before 2026 belongs to that throwaway chain
- Use new key pairs for production deployments

### Dependency Security
All dependencies are modern (axios ^1.7.2, Node.js 22+ requirement):
```bash
# Verify dependencies are current
npm outdated

# Run security audit
npm audit
```

## Notes and limitations

- **The demo forces the source to BBC** because only a BBC scraper is implemented; the prime-table logic for
  the other four platforms (CNN, The Economist, The Wall Street Journal, WHO) is intact and ready for new
  scrapers.
- **BBC selectors are layout-specific** (2021 page structure). If scraping fails with "no articles" or
  "could not extract article content", the BBC front page has likely been redesigned — update the selectors in
  [`ScraperJS/Scraper.js`](./ScraperJS/Scraper.js).
- Static HTML scraping is implemented with `axios` (HTTP fetch) and `linkedom`
  (CSS-selector DOM parsing) instead of the legacy `scraperjs` package, which
  was abandoned and pulled in a vulnerable `request`-based dependency tree.

## License

MIT — see [LICENSE](./LICENSE) (the thesis in `.Docs/` remains the author's original work).