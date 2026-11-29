#!/usr/bin/env bash
# Exit 2 hands the report back to Claude; exit 1 shows the note to the person without stopping the session.
[ -n "$CI" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
command -v jq >/dev/null || { echo 'The lint-on-edit hook needs jq; install it to lint each file as it is written.' >&2; exit 1; }
[ -d node_modules ] || { echo 'The lint-on-edit hook needs node_modules; run npm ci to lint each file as it is written.' >&2; exit 1; }
file=$(jq -r '.tool_input.file_path // empty')
[ -n "$file" ] && [ -f "$file" ] || exit 0
case "$file" in
  "$CLAUDE_PROJECT_DIR"/*) file=${file#"$CLAUDE_PROJECT_DIR"/} ;;
  /*) exit 0 ;;
esac
git check-ignore -q "$file" && exit 0
failed=
# the session's direnv export reaches its Bash commands, not hooks, so the linters run under .nvmrc's Node through direnv
case "$file" in
  coverage/*) exit 0 ;;
  src/*.css) linters=(stylelint) ;;
  *.ts | *.tsx | *.js | *.mjs | *.cjs) linters=(oxlint eslint) ;;
  src/*.html) linters=(eslint) ;;
  *) exit 0 ;;
esac
node_note=
if command -v direnv >/dev/null && DIRENV_LOG_FORMAT= direnv exec . true >/dev/null 2>&1; then
  run() { DIRENV_LOG_FORMAT= direnv exec . "$@"; }
else
  run() { "$@"; }
  node_note=$'\n(.envrc did not load, so these ran under the Node that started Claude Code; run direnv status to see why.)'
fi
report=
for linter in "${linters[@]}"; do
  case "$linter" in
    stylelint) out=$(run npx stylelint --max-warnings 0 "$file" 2>&1) || failed=1 ;;
    oxlint) out=$(run npx oxlint --type-aware --deny-warnings "$file" 2>&1) || failed=1 ;;
    eslint) out=$(run npx eslint --no-warn-ignored --max-warnings 0 "$file" 2>&1) || failed=1 ;;
  esac
  report="$report$out"$'\n'
done
[ -z "$failed" ] && exit 0
printf 'The linters CI runs refuse %s:\n%s%s\n' "$file" "$report" "$node_note" >&2
exit 2
