#!/bin/bash
# main merges only an up-to-date head, so a run on a branch main has moved past spends the whole gate and can never merge
[ -n "$CI" ] && exit 0
command -v jq >/dev/null || { echo "push-current.sh needs jq to read the command; install it (brew install jq)" >&2; exit 2; }
input=$(cat)
command=$(jq -r '.tool_input.command // ""' <<<"$input")
dir=$(jq -r '.cwd // "."' <<<"$input")
push='git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+(push|please)'
grep -qE "(^|[;&|(][[:space:]]*)$push([[:space:]]|$)" <<<"$command" || exit 0
# the hook runs before the command, so it can judge only a push that runs alone
if ! grep -qE "^[[:space:]]*$push([[:space:]][^;&|<>\`\$()]*)?[[:space:]]*$" <<<"$command"; then
  echo "Refused: run the push as a command of its own, so the branch checked is the one pushed. Rebase or switch first, in a command before it." >&2
  exit 2
fi
target=$(sed -nE 's/^[[:space:]]*git[[:space:]]+-C[[:space:]]+([^[:space:]]+).*/\1/p' <<<"$command")
[ -n "$target" ] && dir=$target
cd "$dir" 2>/dev/null && git rev-parse --git-dir >/dev/null 2>&1 || exit 0
args=$(sed -E "s/^[[:space:]]*$push//" <<<"$command" | tr -d "'\"")
refs=()
for word in $args; do
  case $word in
    --delete|-d|--tags|--all|--mirror) exit 0 ;;
    -*) ;;
    *) refs+=("${word#+}") ;;
  esac
done
# the first word that isn't a flag names the remote, the rest are refspecs
[ ${#refs[@]} -gt 0 ] && refs=("${refs[@]:1}")
[ ${#refs[@]} -eq 0 ] && refs=(HEAD)
git fetch -q origin main 2>/dev/null || exit 0
behind=
for spec in "${refs[@]}"; do
  source=${spec%%:*}
  destination=${spec#*:}
  [ -z "$source" ] && exit 0
  [ "${destination#refs/heads/}" = main ] && continue
  git rev-parse -q --verify "$source^{commit}" >/dev/null || { behind="$behind $source (not found)"; continue; }
  git merge-base --is-ancestor origin/main "$source" || behind="$behind $source"
done
[ -z "$behind" ] && exit 0
echo "Refused: main has moved past$behind. Rebase onto origin/main in its own command, then push the fixes with the rebase (AGENTS.md, the up-to-date rule)." >&2
exit 2
