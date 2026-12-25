#!/usr/bin/env bash
# Exit 2 refuses the write and hands Claude the reason. A command can still write anywhere: its text doesn't say where, and only Claude Code's sandbox holds that.
[ -n "$CI" ] && exit 0
command -v jq >/dev/null || { echo 'The own-checkout hook needs jq; install it to keep each session to its own checkout.' >&2; exit 1; }
file=$(jq -r '.tool_input.file_path // .tool_input.notebook_path // empty')
[ -n "$file" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0
case "/$file/" in */../*) echo "$file climbs with ..; give the path without it." >&2; exit 2 ;; esac
if [ -L "$file" ]; then file=$(readlink -f "$file"); fi
folder=$(dirname "$file")
while [ ! -d "$folder" ]; do folder=$(dirname "$folder"); done
gitFolder() { (cd -P "$1" && cd -P "$(git rev-parse --git-common-dir)" && pwd -P); }
theirs=$(gitFolder "$folder" 2>/dev/null) || exit 0
isOwnWorktree() { [ "$theirs" = "$(gitFolder .)" ]; }
isOwnWorktree && exit 0
project() { git --git-dir="$1" config --get remote.origin.url | tr '[:upper:]' '[:lower:]' | sed -E 's#/+$##; s#\.git$##; s#^.*[:/]([^/]+/[^/]+)$#\1#'; }
ours=$(project "$(gitFolder .)")
[ -n "$ours" ] && [ "$(project "$theirs")" = "$ours" ] || exit 0
top=$(git -C "$folder" rev-parse --show-toplevel 2>/dev/null || dirname "$theirs")
echo "$file is in $top, another session's checkout of this project. Change the file in your own, $CLAUDE_PROJECT_DIR, or message the session that works there." >&2
exit 2
