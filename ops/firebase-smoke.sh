#!/usr/bin/env bash
set -euo pipefail
base=https://luminari-collective.web.app
get() { curl --fail --silent --show-error --retry 2 --max-time 20 "$base/$1"; }
for n in {1..12}; do
  if [[ $(get "release.txt?version=$GITHUB_SHA") == "$GITHUB_SHA" ]]; then break; fi
  sleep 5
done
[[ $(get "release.txt?version=$GITHUB_SHA") == "$GITHUB_SHA" ]]
[[ $(get "contact/?version=$GITHUB_SHA") == *'mailto:dlamini.sibahle@luminaricollective.com?subject='* ]]
[[ $(get "sitemap.xml?version=$GITHUB_SHA") == *'https://luminaricollective.com/services/'* ]]
[[ $(curl -sS -L --max-time 20 -o /dev/null -w '%{http_code}' "$base/api/enquiry.php") == 404 ]]
