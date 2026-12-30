#!/usr/bin/env bash
# Exit 2 hands the report back to Claude; exit 1 shows the note to the person without stopping the session.
[ -n "$CI" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
command -v jq >/dev/null || { echo 'The lint-on-edit hook needs jq; install it to lint each file as it is written.' >&2; exit 1; }
input=$(cat)
# a subagent runs beside its parent, with none of its rules and no SessionStart of its own, so it copies the session's mark and keeps its own list of rules named
session="${TMPDIR:-/tmp}/lint-edit-$(jq -r '.session_id // "none"' <<<"$input")"
looked="$session$(jq -r '.agent_id // ""' <<<"$input")"
named="$looked.named"
# the first mark is made before the first command, so what that command writes is seen; a compacted session may have lost the rules it read, so each is named again
if [ "$(jq -r .hook_event_name <<<"$input")" = SessionStart ]; then
  find "${TMPDIR:-/tmp}/" -maxdepth 1 -type f -name 'lint-edit-*' -mtime +7 -delete 2>/dev/null
  [ -f "$looked" ] || touch "$looked"
  rm -f "$named"
  exit 0
fi
[ -f "$looked" ] || { [ -f "$session" ] && cp -p "$session" "$looked"; }
# a file git can't merge holds both sides until someone settles it
if [ -f "$looked" ] && [ -n "$(git ls-files --unmerged)" ]; then
  jq -n '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: "Nothing is linted while git holds an unmerged file; what is written meanwhile is linted once the merge is settled."}}'
  exit 0
fi
# a command doesn't say what it wrote, and Claude Code runs no PostToolUse after one that fails, so this reads every file written since the hook last looked
changed=()
if [ -f "$looked" ]; then
  # macOS finds a file by its old name when a rename changed only the case, so a name git no longer lists is dropped
  listed=$(git -c core.quotePath=false ls-files --cached --others --exclude-standard) || exit 0
  looking=$(mktemp "$looked.XXXXXX") || exit 0
  since=$(date -r "$looked" +%s)
  while IFS= read -r file; do
    # the change time, because a move keeps the old modification time; find, because macOS's bash compares only whole seconds
    [ -f "$file" ] && [ -n "$(find "$file" -newercm "$looked")" ] && changed+=("$file")
  done < <({
    git -c core.quotePath=false diff --name-only HEAD
    git -c core.quotePath=false ls-files --others --exclude-standard
    git -c core.quotePath=false log --since="@$((since - 1))" --format= --name-only HEAD
  } 2>/dev/null | sort -u | grep -xFf <(printf '%s\n' "$listed"))
  mv "$looking" "$looked"
else
  touch "$looked"
  edited=$(jq -r '.tool_input.file_path // empty' <<<"$input")
  case "$edited" in
    "$CLAUDE_PROJECT_DIR"/*) edited=${edited#"$CLAUDE_PROJECT_DIR"/} ;;
    /*) edited= ;;
  esac
  [ -f "$edited" ] && ! git check-ignore -q "$edited" && changed=("$edited")
fi
[ ${#changed[@]} -gt 0 ] || exit 0
# the session's direnv export reaches its Bash commands, not hooks, so what runs here runs under .nvmrc's Node through direnv
node_note=
if command -v direnv >/dev/null && DIRENV_LOG_FORMAT= direnv exec . true >/dev/null 2>&1; then
  run() { DIRENV_LOG_FORMAT= direnv exec . "$@"; }
else
  run() { "$@"; }
  node_note=$'\n(.envrc did not load, so these ran under the Node that started Claude Code; run direnv status to see why.)'
fi
# a rebase or a pull writes files as main has them, and those are no one's change here
ours=$({
  git -c core.quotePath=false diff --name-only origin/main -- "${changed[@]}" || printf '%s\n' "${changed[@]}"
  git -c core.quotePath=false ls-files --others --exclude-standard -- "${changed[@]}"
} 2>/dev/null | sort -u)
touch "$named"
unnamed= rules=
if [ -n "$ours" ]; then
  files=()
  while IFS= read -r file; do files+=("$file"); done <<<"$ours"
  if covering=$(run node --no-warnings --input-type=module -e 'import {rulesByFile} from "./scripts/rulesByFile.mjs"; console.log(rulesByFile.covering(process.argv.slice(1)).join("\n"))' -- "${files[@]}" 2>&1); then
    unnamed=$(grep -vxFf "$named" <<<"$covering")
    [ -n "$unnamed" ] && rules="These rules cover files changed in this checkout. Read each one that isn't in your context yet, and bring the change into line with it before moving on:"$'\n'"$unnamed"
  else
    rules="No rules can be named for what changed, because scripts/rulesByFile.mjs failed: $covering$node_note"
  fi
fi
names_the_rules() { [ -n "$unnamed" ] && printf '%s\n' "$unnamed" >>"$named"; }
passes() {
  names_the_rules
  [ -n "$rules" ] && jq -n --arg rules "$rules" '{hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: $rules}}'
  exit 0
}
sheets=() scripts=() pages=()
for file in "${changed[@]}"; do
  case "$file" in
    coverage/*) ;;
    src/*.css) sheets+=("$file") ;;
    *.ts | *.tsx | *.js | *.mjs | *.cjs) scripts+=("$file") ;;
    src/*.html) pages+=("$file") ;;
  esac
done
count=$((${#sheets[@]} + ${#scripts[@]} + ${#pages[@]}))
[ "$count" -gt 0 ] || passes
[ "$count" -le 200 ] || { echo "$count files changed at once, too many for the lint-on-edit hook; run npm run lint, npm run lint:css and npm run lint:style."$'\n'"$rules" >&2; names_the_rules; exit 2; }
if [ ! -d node_modules ]; then
  names_the_rules
  # exit 1 would show Claude nothing, so the note goes to the person and the rules to Claude
  jq -n --arg rules "$rules" '{systemMessage: "The lint-on-edit hook needs node_modules; run npm ci to lint each file as it is written."}
    + if $rules == "" then {} else {hookSpecificOutput: {hookEventName: "PostToolUse", additionalContext: $rules}} end'
  exit 0
fi
failed=
report=
lint() {
  local out
  out=$(run npx "$@" 2>&1) || { failed=1; report="$report$out"$'\n'; }
}
[ ${#sheets[@]} -gt 0 ] && lint stylelint --max-warnings 0 "${sheets[@]}"
# oxlint given some files of scripts/ alone loses Node's types and refuses sound code, so it reads the whole tree and the changed files' lines are kept
if [ ${#scripts[@]} -gt 0 ] && ! out=$(run node_modules/.bin/oxlint --type-aware --deny-warnings -f unix 2>&1); then
  out=$(awk -F: '
    NR == FNR {changed[$0]; next}
    /^[^ ]+:[0-9]+:[0-9]+: / {if ($1 in changed) print; next}
    NF && !/^[0-9]+ problems?/' <(printf '%s\n' "${scripts[@]}") - <<<"$out")
  [ -n "$out" ] && { failed=1; report="$report$out"$'\n'; }
fi
[ $((${#scripts[@]} + ${#pages[@]})) -gt 0 ] && lint eslint --no-warn-ignored --max-warnings 0 "${scripts[@]}" "${pages[@]}"
[ -z "$failed" ] && passes
names_the_rules
printf 'The linters CI runs refuse files changed in this checkout since the last look. Someone else may have changed them:\n%s%s\n%s\n' "$report" "$node_note" "$rules" >&2
exit 2
