const driver = require("bigchaindb-driver");
const fs = require("fs");
const path = require("path");

const KEY_FILE = path.join(__dirname, "Keys", "node_keys.json");

function main() {
  if (fs.existsSync(KEY_FILE)) {
    console.log(
      "> Key file already exists (" + KEY_FILE + "); keeping it."
    );
    console.log("> Delete the file to generate a fresh keypair.");
    return;
  }

  fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true });

  const extractor_keys = new driver.Ed25519Keypair();

  fs.writeFileSync(KEY_FILE, JSON.stringify(extractor_keys) + "\n");
  console.log("> Node keypair written to " + KEY_FILE);
}

main();
