#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(mktemp -d)
server_pid=''
cleanup() {
  if [[ -n "$server_pid" ]]; then kill "$server_pid" 2>/dev/null || true; fi
  rm -rf "$root"
}
trap cleanup EXIT
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()')
origin="http://127.0.0.1:$port"
endpoint="$origin/api/enquiry.php"
export LUMINARI_SITE_ORIGIN="$origin" LUMINARI_MAIL_FROM=studio@example.test LUMINARI_RATE_DIR="$root"
export LUMINARI_TEST_MAILBOX="$root/mail"
cat > "$root/sink" <<'SH'
#!/bin/sh
cat >> "$LUMINARI_TEST_MAILBOX"
SH
chmod 700 "$root/sink"
php -l public/api/enquiry.php
php -d "sendmail_path=$root/sink" -S "127.0.0.1:$port" -t public >"$root/server.log" 2>&1 &
server_pid=$!
for i in {1..50}; do
  if curl --noproxy '*' -s "$endpoint" -o /dev/null; then break; fi
  sleep .1
done
check() {
  local expect=$1
  shift
  local actual
  actual=$(curl --noproxy '*' -sS -o "$root/response" -w '%{http_code}' "$@" "$endpoint")
  if [[ "$actual" != "$expect" ]]; then
    echo "Expected $expect, received $actual"
    cat "$root/response" "$root/server.log"
    exit 1
  fi
}
check 405
check 403 -X POST
check 403 -X POST -H 'Origin: https://other.example.test'
check 415 -H "Origin: $origin" -d 'invalid'
post=(-H "Origin: $origin" -H 'Content-Type: application/json')
check 422 "${post[@]}" -d '{}'
check 400 "${post[@]}" -d 'broken'
valid='{"name":"Test Client","email":"test@example.test","organisation":"Fixture","service":"business-advisory","message":"Local integration check only.","consent":true,"website":""}'
check 422 "${post[@]}" -d "${valid/true/false}"
check 422 "${post[@]}" -d "${valid/business-advisory/unknown}"
check 422 "${post[@]}" -d "${valid/\"website\":\"\"/\"website\":\"bot\"}"
for i in {1..5}; do
  check 202 "${post[@]}" -d "$valid"
  python3 -c 'import json,sys; assert json.load(open(sys.argv[1]))["accepted"] is True' "$root/response"
done
check 429 "${post[@]}" -d "$valid"
python3 - "$root/mail" <<'PY'
from pathlib import Path
import sys
raw = Path(sys.argv[1]).read_text()
assert raw.count('To: dlamini.sibahle@luminaricollective.com, mndebele.nondumiso@luminaricollective.com') == 5
assert raw.count('Reply-To: test@example.test') == 5
PY
echo 'Enquiry validation, local mail handoff and rate limit passed.'
