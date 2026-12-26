#!/usr/bin/env bash
# A Mac runner's bash is 3.2: no mapfile, and an empty array needs a guard under set -u
set -euo pipefail
projects=$1
shard=$2
shift 2
only=()
if [ "${DRAFT:-}" = true ]; then
  started=$(git merge-base HEAD "$BASE")
  git diff --no-renames --name-only "$started" HEAD > "$RUNNER_TEMP/changed"
  changed=()
  while IFS= read -r file || [ -n "$file" ]; do changed+=("$file"); done < "$RUNNER_TEMP/changed"
  node scripts/playwright/journeysChanged.mjs ${changed[@]+"${changed[@]}"} > "$RUNNER_TEMP/journeys"
  while IFS= read -r journey || [ -n "$journey" ]; do only+=("$journey"); done < "$RUNNER_TEMP/journeys"
  if [ ${#only[@]} -eq 0 ]; then
    echo "No changed file was traced to a journey, so none ran: a change to the site's own components, hooks and styles is not traced. Marking it ready walks them all" >> "$GITHUB_STEP_SUMMARY"
    exit 0
  fi
  only+=(--pass-with-no-tests)
fi
npx playwright test ${only[@]+"${only[@]}"} --project="$projects" --shard="$shard" --reporter=line,json "$@"
