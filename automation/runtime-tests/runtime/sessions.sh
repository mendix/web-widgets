#!/usr/bin/env bash
# Prints the runtime's session counts (admin API action runtime_statistics), asked from inside the container
# because the admin API listens only there.
set -euo pipefail
docker exec "${RUNTIME_TESTS_PROJECT:-tim-runtime-tests}-mxruntime-1" python3 -c '
import base64, json, urllib.request
req = urllib.request.Request("http://127.0.0.1:8090/", data=json.dumps({"action": "runtime_statistics", "params": {}}).encode(),
    headers={"Content-Type": "application/json", "X-M2EE-Authentication": base64.b64encode(b"Password1!").decode()})
print(json.dumps(json.load(urllib.request.urlopen(req))["feedback"]["sessions"]))
'
