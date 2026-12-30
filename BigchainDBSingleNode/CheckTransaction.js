const axios = require("axios");
const util = require("util");

const BigchainDB_API_Endpoint =
  process.env.BIGCHAINDB_API_ENDPOINT || "http://localhost:39984/api/v1/";

async function CheckTransaction(transaction_id) {
  const response = await axios.get(
    BigchainDB_API_Endpoint + "transactions/" + transaction_id
  );

  console.log(
    "> ##########################################################################################################"
  );
  console.log(util.inspect(response.data, false, null, true));
  console.log(
    "> ##########################################################################################################"
  );

  return response.data;
}

module.exports = { CheckTransaction };
