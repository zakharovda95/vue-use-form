#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [[ $# -ne 1 ]]; then
  printf 'Usage: bash scripts/bump-version.sh patch|minor|major\n' >&2
  exit 2
fi

case "$1" in
  patch | minor | major) npm run "release:$1" ;;
  *)
    printf 'Expected patch, minor, or major.\n' >&2
    exit 2
    ;;
esac
