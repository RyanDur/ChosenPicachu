#!/bin/bash
[ -n "$CI" ] && exit 0
input=$(cat)
if ! command -v jq >/dev/null; then
  grep -qE 'push|please' <<<"$input" || exit 0
  echo "Refused: push-current.sh needs jq to read the push; install it (brew install jq)." >&2
  exit 2
fi
command=$(jq -r '.tool_input.command // ""' <<<"$input")
dir=$(jq -r '.cwd // "."' <<<"$input")
unquoted=$(sed -E "s/'[^']*'//g; s/\"[^\"]*\"//g" <<<"$command")
global='([[:space:]]+(-[cC][[:space:]]+[^[:space:]]+|--[a-z-]+(=[^[:space:]]+)?))*'
grep -qE "(^|[^[:alnum:]_.-])git$global[[:space:]]+(push|please)([^[:alnum:]_-]|$)" <<<"$unquoted" || exit 0
plain='^[[:space:]]*git([[:space:]]+-C[[:space:]]+[^[:space:];&|<>`$()]+)?[[:space:]]+(push|please)([[:space:]]+[^;&|<>`$()]*)?$'
# the hook runs before the command, so it can judge only a push that runs alone
if [ "$(wc -l <<<"$command")" -gt 1 ] || ! grep -qE "$plain" <<<"$command"; then
  echo "Refused: run the push alone, as git [-C <dir>] push|please <remote> <refspec>, so the branch checked is the one pushed. Rebase or switch in a command before it." >&2
  exit 2
fi
target=$(sed -nE 's/^[[:space:]]*git[[:space:]]+-C[[:space:]]+([^[:space:]]+).*/\1/p' <<<"$command")
target=${target/#\~/$HOME}
[ -n "$target" ] && { [[ $target = /* ]] && dir=$target || dir=$dir/$target; }
if ! cd "$dir" 2>/dev/null || ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "Refused: no checkout at $dir to check the push against." >&2
  exit 2
fi
if ! git fetch -q origin main 2>/dev/null; then
  echo "push-current.sh couldn't fetch origin/main, so this push went unchecked against it." >&2
  exit 1
fi
words=()
for word in $(sed -E 's/^[[:space:]]*git([[:space:]]+-C[[:space:]]+[^[:space:]]+)?[[:space:]]+(push|please)//' <<<"$command" | tr -d "'\""); do
  case $word in
    --delete|-d|--tags|--all|--mirror) exit 0 ;;
    -*) ;;
    *) words+=("${word#+}") ;;
  esac
done
refspecs=("${words[@]:1}")
[ ${#refspecs[@]} -eq 0 ] && refspecs=(HEAD)
behind=
for refspec in "${refspecs[@]}"; do
  source=${refspec%%:*}
  [ -z "$source" ] && continue
  [ "${refspec#*:}" = main ] || [ "${refspec#*:}" = refs/heads/main ] && continue
  git rev-parse -q --verify "$source^{commit}" >/dev/null || { behind="$behind $source (not found)"; continue; }
  git merge-base --is-ancestor origin/main "$source" || behind="$behind $source"
done
[ -z "$behind" ] && exit 0
echo "Refused: main has moved past$behind. Rebase onto origin/main in its own command, then push the fixes with the rebase (AGENTS.md, the up-to-date rule)." >&2
exit 2
