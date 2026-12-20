#!/usr/bin/env bash
# Exit 2 hands the report back to Claude; exit 1 shows the note to the person without stopping the session.
[ -n "$CI" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
command -v jq >/dev/null || { echo 'The lint-on-edit hook needs jq; install it to lint each file as it is written.' >&2; exit 1; }
input=$(cat)
# a command doesn't say what it wrote, and Claude Code runs no PostToolUse after one that fails, so this reads every file written since the hook last looked
looked="${TMPDIR:-/tmp}/lint-edit-$(jq -r '.session_id // "none"' <<<"$input")"
changed=()
if [ -f "$looked" ]; then
  looking=$(mktemp "$looked.XXXXXX") || exit 0
  since=$(date -r "$looked" +%s)
  while IFS= read -r file; do
    # the change time, because a move keeps the old modification time; find, because macOS's bash compares only whole seconds
    [ -f "$file" ] && [ -n "$(find "$file" -newercm "$looked")" ] && changed+=("$file")
  done < <({
    git -c core.quotePath=false diff --name-only HEAD
    git -c core.quotePath=false ls-files --others --exclude-standard
    git -c core.quotePath=false log --since="@$((since - 1))" --format= --name-only HEAD
  } 2>/dev/null | sort -u)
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
[ "$count" -gt 0 ] || exit 0
[ "$count" -le 200 ] || { echo "$count files changed at once, too many for the lint-on-edit hook; run npm run lint, npm run lint:css and npm run lint:style." >&2; exit 2; }
[ -d node_modules ] || { echo 'The lint-on-edit hook needs node_modules; run npm ci to lint each file as it is written.' >&2; exit 1; }
# the session's direnv export reaches its Bash commands, not hooks, so the linters run under .nvmrc's Node through direnv
node_note=
if command -v direnv >/dev/null && DIRENV_LOG_FORMAT= direnv exec . true >/dev/null 2>&1; then
  run() { DIRENV_LOG_FORMAT= direnv exec . "$@"; }
else
  run() { "$@"; }
  node_note=$'\n(.envrc did not load, so these ran under the Node that started Claude Code; run direnv status to see why.)'
fi
failed=
report=
lint() {
  local out
  out=$(run npx "$@" 2>&1) || { failed=1; report="$report$out"$'\n'; }
}
[ ${#sheets[@]} -gt 0 ] && lint stylelint --max-warnings 0 "${sheets[@]}"
[ ${#scripts[@]} -gt 0 ] && lint oxlint --type-aware --deny-warnings "${scripts[@]}"
[ $((${#scripts[@]} + ${#pages[@]})) -gt 0 ] && lint eslint --no-warn-ignored --max-warnings 0 "${scripts[@]}" "${pages[@]}"
[ -z "$failed" ] && exit 0
printf 'The linters CI runs refuse files changed in this checkout since the last look. Someone else may have changed them:\n%s%s\n' "$report" "$node_note" >&2
exit 2
