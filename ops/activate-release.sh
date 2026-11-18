#!/usr/bin/env bash
# Executed on the verified hosting account via SSH; document root points to current.
set -euo pipefail
root=$1
release=$2
[[ $root =~ ^/[a-zA-Z0-9_./-]+$ && $release =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]]
cd -- "$root"
[[ -f .luminari-production && -d releases && ! -L releases ]]
[[ ! -e current || -L current ]]
[[ -f "releases/$release/index.html" && -f "releases/$release/.htaccess" && -f "releases/$release/api/enquiry.php" ]]
# Keep a private list of this build's assets before adding the preceding build.
(cd "releases/$release" && find assets -type f -print0) > "releases/.$release-assets"
old=$(readlink current || true)
if [[ -n $old ]]; then
  [[ $old =~ ^releases/[a-f0-9]{40}-[0-9]+-[0-9]+$ && -d $old ]]
  # Keep the previous bundle addressable by tabs opened before activation.
  old_name=${old#releases/}
  if [[ -f releases/.$old_name-assets ]]; then
    while IFS= read -r -d '' asset; do
      [[ $asset == assets/* && $asset != *..* ]]
      mkdir -p "releases/$release/$(dirname -- "$asset")"
      if [[ ! -e releases/$release/$asset ]]; then
        cp -p -- "$old/$asset" "releases/$release/$asset"
      fi
    done < "releases/.$old_name-assets"
  fi
  ln -s "$old" "previous-$release"
  mv -Tf "previous-$release" previous
fi
ln -s "releases/$release" "activate-$release"
mv -Tf "activate-$release" current
