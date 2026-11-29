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
if command -v direnv >/dev/null; then
  direnv exec . true >/dev/null 2>&1 || { echo 'The lint-on-edit hook could not load .envrc; run direnv allow and install the .nvmrc Node to lint each file as it is written.' >&2; exit 1; }
  run() { direnv exec . "$@"; }
else
  run() { "$@"; }
fi
case "$file" in
  coverage/*) exit 0 ;;
  src/*.css) report=$(run npx stylelint --max-warnings 0 "$file" 2>&1) || failed=1 ;;
  *.ts | *.tsx | *.js | *.mjs | *.cjs)
    report=$(run npx oxlint --type-aware --deny-warnings "$file" 2>&1) || failed=1
    report="$report"$'\n'$(run npx eslint --no-warn-ignored --max-warnings 0 "$file" 2>&1) || failed=1 ;;
  src/*.html) report=$(run npx eslint --no-warn-ignored --max-warnings 0 "$file" 2>&1) || failed=1 ;;
  *) exit 0 ;;
esac
[ -z "$failed" ] && exit 0
printf 'The linters CI runs refuse %s:\n%s\n' "$file" "$report" >&2
exit 2
