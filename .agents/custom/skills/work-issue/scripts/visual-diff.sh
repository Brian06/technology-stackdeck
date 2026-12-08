#!/usr/bin/env bash
# Screenshot every page in every theme on desktop and Pixel 7, for a base ref and
# for the working tree, and diff them pixel by pixel.
#
# Usage: visual-diff.sh [base-ref] [out-dir]
#   base-ref  defaults to main
#   out-dir   defaults to a fresh temp folder; diffs land in <out-dir>/results
#
# Set VQA_SKIP_BUILD=1 when dist/ already holds a build of the working tree
# (the work-issue skill builds once so parallel reviewers never rebuild it).
#
# Exit code 0 = no visual change. 1 = some pages changed: open the *-diff.png files
# under <out-dir>/results and decide whether each change is intended.
set -euo pipefail

BASE_REF="${1:-main}"
OUT="${2:-$(mktemp -d -t visual-diff)}"
REPO="$(git rev-parse --show-toplevel)"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG="$HERE/visual-diff.config.ts"
BASE_TREE="$OUT/base"

cleanup() { git -C "$REPO" worktree remove --force "$BASE_TREE" >/dev/null 2>&1 || true; }
trap cleanup EXIT

echo "› Building $BASE_REF in a temporary worktree"
git -C "$REPO" worktree add --detach "$BASE_TREE" "$BASE_REF" >/dev/null
(cd "$BASE_TREE" && pnpm install --frozen-lockfile --prefer-offline >/dev/null && pnpm astro build >/dev/null)

echo "› Capturing the baseline"
(cd "$REPO" && VQA_ROOT="$BASE_TREE" VQA_OUT="$OUT" pnpm exec playwright test -c "$CONFIG" --update-snapshots >/dev/null)

if [[ "${VQA_SKIP_BUILD:-}" != "1" ]]; then
  echo "› Building the working tree"
  (cd "$REPO" && pnpm astro build >/dev/null)
fi

echo "› Comparing"
set +e
(cd "$REPO" && VQA_ROOT="$REPO" VQA_OUT="$OUT" pnpm exec playwright test -c "$CONFIG")
status=$?
set -e

echo
echo "Baseline: $OUT/baseline"
echo "Diffs:    $OUT/results (look for *-diff.png, *-actual.png, *-expected.png)"
exit $status
