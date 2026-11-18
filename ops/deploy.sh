#!/usr/bin/env bash
set -euo pipefail
: "${DEPLOY_HOST:?}" "${DEPLOY_USER:?}" "${DEPLOY_PORT:=22}" "${DEPLOY_ROOT:?}" "${DEPLOY_KEY:?}" "${DEPLOY_KNOWN_HOSTS:?}"
[[ $DEPLOY_HOST =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ && $DEPLOY_USER =~ ^[a-zA-Z0-9_][a-zA-Z0-9_-]*$ && $DEPLOY_PORT =~ ^[0-9]{1,5}$ ]]
[[ $DEPLOY_ROOT =~ ^/[a-zA-Z0-9_./-]+$ && $DEPLOY_ROOT != / && $DEPLOY_ROOT != *..* ]]
release="$GITHUB_SHA-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
[[ $release =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]]
umask 077
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
printf '%s\n' "$DEPLOY_KEY" > "$temp/key"
printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$temp/known_hosts"
unset DEPLOY_KEY DEPLOY_KNOWN_HOSTS
remote=(ssh -o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$temp/known_hosts" -i "$temp/key" -p "$DEPLOY_PORT" "$DEPLOY_USER@$DEPLOY_HOST")
"${remote[@]}" "cd '$DEPLOY_ROOT' && test -f .luminari-production && test -d releases && test ! -L releases && mkdir -m 755 releases/'$release' && tar -xzf - -C releases/'$release'" < release.tgz
"${remote[@]}" "bash -s -- '$DEPLOY_ROOT' '$release'" < ops/activate-release.sh
if ! python3 ops/smoke.py; then
  if ! "${remote[@]}" "bash -s -- '$DEPLOY_ROOT' '$release'" < ops/rollback.sh; then
    echo 'Rollback unavailable. Inspect the production document root immediately.' >&2
  fi
  exit 1
fi
