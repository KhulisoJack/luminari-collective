#!/usr/bin/env bash
# Avoid rolling back another release or a validated first installation.
set -euo pipefail
cd -- "$1"
[[ -f .luminari-production && $(readlink current) == "releases/$2" ]]
target=$(readlink previous)
[[ $target =~ ^releases/[a-f0-9]{40}-[0-9]+-[0-9]+$ && -f $target/index.html ]]
ln -s "$target" "rollback-$2"
mv -Tf "rollback-$2" current
