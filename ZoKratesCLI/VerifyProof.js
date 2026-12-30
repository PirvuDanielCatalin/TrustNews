const { execFile } = require("child_process");
const { promisify } = require("util");
const fs = require("fs");
const path = require("path");

const execFileAsync = promisify(execFile);

const PUBLIC_INFO_DIR = path.join(__dirname, "PublicInfo");
const GENERATED_INFO_DIR = path.join(__dirname, "GeneratedInfo");

/**
 * Writes the proof to GeneratedInfo and verifies it with the zokrates CLI.
 *
 * @param {object} proof parsed Groth16 proof
 * @returns {Promise<string>} the zokrates output (e.g. "Proof verified.")
 */
async function VerifyProof(proof) {
  fs.mkdirSync(GENERATED_INFO_DIR, { recursive: true });

  const proof_path = path.join(GENERATED_INFO_DIR, "proof_verified.json");
  fs.writeFileSync(proof_path, JSON.stringify(proof));

  const { stdout } = await execFileAsync("zokrates", [
    "verify",
    "--proof-path",
    proof_path,
    "--verification-key-path",
    path.join(PUBLIC_INFO_DIR, "verification.key"),
  ]);

  return stdout.trim();
}

module.exports = { VerifyProof };
