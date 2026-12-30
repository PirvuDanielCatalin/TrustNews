const driver = require("bigchaindb-driver");

const BigchainDB_API_Endpoint =
  process.env.BIGCHAINDB_API_ENDPOINT || "http://localhost:39984/api/v1/";

const BigchainDB_Connection = new driver.Connection(BigchainDB_API_Endpoint);

function logTransactionBanner(message) {
  console.log(
    "> ##########################################################################################################"
  );
  console.log(message);
  console.log(
    "> ##########################################################################################################"
  );
}

async function CreateNews(
  title,
  content_of_news,
  proof,
  current_owner_public_key,
  current_owner_private_key
) {
  const asset = {
    title: title,
    content: content_of_news,
    proof: proof,
    datetime: new Date().toString(),
  };

  const outputs = [
    driver.Transaction.makeOutput(
      driver.Transaction.makeEd25519Condition(current_owner_public_key)
    ),
  ];

  const tx = driver.Transaction.makeCreateTransaction(
    asset,
    null,
    outputs,
    current_owner_public_key
  );

  const tx_signed = driver.Transaction.signTransaction(
    tx,
    current_owner_private_key
  );

  const tx_received = await BigchainDB_Connection.postTransactionCommit(
    tx_signed
  );

  logTransactionBanner(
    "> CREATE transaction " + tx_received.id + " successfully posted."
  );

  return tx_signed;
}

async function TransferNews(
  inputs,
  new_owner_public_key,
  current_owner_private_key
) {
  const outputs = [
    driver.Transaction.makeOutput(
      driver.Transaction.makeEd25519Condition(new_owner_public_key)
    ),
  ];

  const tx = driver.Transaction.makeTransferTransaction(
    inputs,
    outputs,
    null
  );

  const tx_signed = driver.Transaction.signTransaction(
    tx,
    current_owner_private_key
  );

  const tx_received = await BigchainDB_Connection.postTransactionCommit(
    tx_signed
  );

  logTransactionBanner(
    "> TRANSFER transaction " + tx_received.id + " successfully posted."
  );

  return tx_signed.id;
}

module.exports = { CreateNews, TransferNews };
