#!/usr/bin/env bash
# Exit 2 refuses the write and hands Claude the reason. A command can still write anywhere: its text doesn't say where, and only Claude Code's sandbox holds that.
[ -n "$CI" ] && exit 0
command -v jq >/dev/null || exit 0
input=$(cat)
file=$(jq -r '.tool_input.file_path // .tool_input.notebook_path // empty' <<<"$input")
[ -n "$file" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0
folder=$(dirname "$file")
while [ ! -d "$folder" ]; do folder=$(dirname "$folder"); done
top=$(git -C "$folder" rev-parse --show-toplevel 2>/dev/null) || exit 0
shared() { (cd "$1" && cd "$(git rev-parse --git-common-dir)" && pwd -P); }
# a session's own worktrees share its git folder, and another checkout has one of its own
[ "$(shared "$top")" = "$(shared .)" ] && exit 0
for scratch in "${TMPDIR:-/tmp}" "$(jq -r '.scratchpad_dir // empty' <<<"$input")"; do
  [ -n "$scratch" ] || continue
  scratch=$(cd "$scratch" 2>/dev/null && pwd -P) || continue
  case "$top/" in "$scratch"/*) exit 0 ;; esac
done
project() { git -C "$1" config --get remote.origin.url | sed -E 's#^.*[:/]([^/]+/[^/]+)$#\1#; s#\.git$##'; }
[ "$(project "$top")" = "$(project .)" ] || exit 0
echo "$file is in $top, another session's checkout of this project. Change the file in your own, $CLAUDE_PROJECT_DIR, or message the session that works there." >&2
exit 2
