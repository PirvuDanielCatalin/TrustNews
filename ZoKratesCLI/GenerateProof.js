const { execFile } = require("child_process");
const { promisify } = require("util");
const fs = require("fs");
const path = require("path");

const execFileAsync = promisify(execFile);

const PUBLIC_INFO_DIR = path.join(__dirname, "PublicInfo");
const GENERATED_INFO_DIR = path.join(__dirname, "GeneratedInfo");

/**
 * Runs the zokrates CLI to compute a witness and generate a Groth16 proof.
 *
 * @param {string|number} witness space-separated witness values, e.g. "5 315"
 * @returns {Promise<object>} the parsed proof
 */
async function GenerateProof(witness) {
  const witness_args = String(witness).trim().split(/\s+/);

  await execFileAsync("zokrates", [
    "compute-witness",
    "--abi-spec",
    path.join(PUBLIC_INFO_DIR, "abi.json"),
    "--input",
    path.join(PUBLIC_INFO_DIR, "out"),
    "--output",
    path.join(GENERATED_INFO_DIR, "witness"),
    ...witness_args,
  ]);

  await execFileAsync("zokrates", [
    "generate-proof",
    "--input",
    path.join(PUBLIC_INFO_DIR, "out"),
    "--proof-path",
    path.join(GENERATED_INFO_DIR, "proof.json"),
    "--proving-key-path",
    path.join(PUBLIC_INFO_DIR, "proving.key"),
    "--witness",
    path.join(GENERATED_INFO_DIR, "witness"),
  ]);

  const proof = JSON.parse(
    fs.readFileSync(path.join(GENERATED_INFO_DIR, "proof.json"), "utf8")
  );

  return proof;
}

module.exports = { GenerateProof };
