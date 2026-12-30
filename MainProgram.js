const fs = require("fs");
const path = require("path");

const bigchaindb_utils = require("./BigchainDBSingleNode/Transactions.js");
const bigchaindb_check = require("./BigchainDBSingleNode/CheckTransaction.js");
const { ScrapeBBC } = require("./ScraperJS/Scraper.js");
const { GenerateProof } = require("./ZoKratesCLI/GenerateProof.js");
const { VerifyProof } = require("./ZoKratesCLI/VerifyProof.js");

// Use environment variable or default to local keys directory
// Generate keys with: npm run generate-keys
const EXTRACTOR_KEY_FILE =
  process.env.EXTRACTOR_KEY_FILE ||
  path.join(__dirname, "BigchainDBSingleNode", "Keys", "node_keys.json");

// Each news platform is assigned a distinct prime number. The product of all
// primes is the public input of the zk-SNARK; the chosen platform's prime is
// the private witness. A valid proof shows that the chosen prime divides the
// product, i.e. that the news came from a known platform, without revealing
// which one.
const news_platforms = [
  { name: "CNN", prime_nr: 3 },
  { name: "BBC", prime_nr: 5 },
  { name: "The Economist", prime_nr: 7 },
  { name: "The Wall Street Journal", prime_nr: 11 },
  { name: "World Health Organization", prime_nr: 17 },
];

// Demo limitation: only the BBC scraper is implemented, so the source is
// always forced to BBC.
const demo_platform = news_platforms.find((platform) => platform.name === "BBC");

function product_of_primes() {
  return news_platforms.reduce(
    (product, platform) => product * platform.prime_nr,
    1
  );
}

async function Extract() {
  // Scrape a random BBC technology article
  const [news_title, news_content] = await ScrapeBBC();

  // Generate and verify the zk-SNARK proof
  const witness = `${demo_platform.prime_nr} ${product_of_primes()}`;
  const proof = await GenerateProof(witness);
  console.log("> Proof verified: " + (await VerifyProof(proof)));

  // Load the extractor's keypair and anchor the news on the blockchain
  const extractor_keys = JSON.parse(
    fs.readFileSync(EXTRACTOR_KEY_FILE, "utf8")
  );

  const created_transaction = await bigchaindb_utils.CreateNews(
    news_title,
    news_content,
    proof,
    extractor_keys.publicKey,
    extractor_keys.privateKey
  );

  await bigchaindb_check.CheckTransaction(created_transaction.id);
}

function Main() {
  const thirty_seconds_time_interval = 30 * 1000;

  console.log(
    "\n> The extractor has started" +
      "\n> Every 30 seconds a new transaction will be made on the blockchain" +
      "\n> To stop the program press Ctrl + C"
  );

  if (!fs.existsSync(EXTRACTOR_KEY_FILE)) {
    console.error(
      "> No keypair found at " +
        EXTRACTOR_KEY_FILE +
        " - run: node BigchainDBSingleNode/GenerateNodeKeys.js"
    );
  }

  const interval = setInterval(() => {
    Extract().catch((error) => {
      console.error(
        "> Extraction cycle failed: " + (error && error.message)
      );
    });
  }, thirty_seconds_time_interval);

  process.on("SIGINT", () => {
    clearInterval(interval);
    console.log("\n> Extractor stopped");
    process.exit(0);
  });

  return 0;
}

Main();
