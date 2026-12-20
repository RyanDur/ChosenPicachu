#!/bin/bash
# Refuses a git push of a branch that main has moved past: main merges only an up-to-date head, so a run on a behind head
# spends the whole gate and can never merge.
input=$(cat)
command=$(jq -r '.tool_input.command // ""' <<<"$input")
dir=$(jq -r '.cwd // "."' <<<"$input")
grep -qE '(^|[;&|(][[:space:]]*|[[:space:]])git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+(push|please)([[:space:]]|$)' <<<"$command" || exit 0
grep -qE '[[:space:]](--delete|-d)([[:space:]]|$)|[[:space:]]:[^[:space:]]' <<<"$command" && exit 0
target=$(grep -oE 'git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?' <<<"$command" | head -1 | sed -nE 's/.*-C[[:space:]]+([^[:space:]]+)/\1/p')
[ -n "$target" ] && dir=$target
cd "$dir" 2>/dev/null || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0
git fetch -q origin main 2>/dev/null || exit 0
refs=$(sed -nE 's/.*git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+(push|please)[[:space:]]+(.*)/\3/p' <<<"$command" | tr ' ' '\n' | grep -vE '^-|^origin$|^$' | sed -E 's/:.*//')
[ -z "$refs" ] && refs=HEAD
behind=
for ref in $refs; do
  git rev-parse -q --verify "$ref^{commit}" >/dev/null || continue
  [ "$(git rev-parse --abbrev-ref "$ref" 2>/dev/null)" = main ] && continue
  git merge-base --is-ancestor origin/main "$ref" || behind="$behind $ref"
done
[ -z "$behind" ] && exit 0
echo "Refused: main has moved past$behind. Rebase onto origin/main first and push the fixes with the rebase (AGENTS.md, the up-to-date rule): a run on a head behind main can never merge." >&2
exit 2
