#!/usr/bin/env bash
# Launch a local BigchainDB all-in-one node (API + MongoDB + Tendermint).
# Volume paths are resolved relative to this script, so the repo can live anywhere.
set -euo pipefail

script_path="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

docker run \
    --detach \
    --name bigchaindbnode1 \
    --publish 39984:9984 \
    --publish 39985:9985 \
    --publish 37017:27017 \
    --publish 36657:26657 \
    --volume "${script_path}/MongoDB/data/db:/data/db" \
    --volume "${script_path}/MongoDB/data/configdb:/data/configdb" \
    --volume "${script_path}/Tendermint/tendermint:/tendermint" \
    bigchaindb/bigchaindb:all-in-one

echo "BigchainDB node started. API endpoint: http://localhost:39984/api/v1/"
echo "Stop it with: docker stop bigchaindbnode1"
