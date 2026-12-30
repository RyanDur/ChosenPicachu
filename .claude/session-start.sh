#!/usr/bin/env bash
# GitHub Actions sets CI, and its runners, where claude-code-action runs this hook, have no direnv.
[ -n "$CLAUDE_ENV_FILE" ] && [ -z "$CI" ] || exit 0
tell() {
  set -- "$notice${notice:+${1:+ }}$1"
  if command -v jq >/dev/null; then
    jq -n --arg m "$1" '{systemMessage: $m, hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $m}}'
  else
    printf '%s\n' "$1"
  fi
  exit 0
}
notice=
if top=$(git rev-parse --show-toplevel 2>/dev/null) && cd "$top" && [ -f .githooks/pre-push ]; then
  case $(git config --local --get core.hooksPath) in
    scripts/git-hooks|.githooks) git config --local --unset core.hooksPath ;;
  esac
  own=$(git config --get core.hooksPath)
  hooks=$(git rev-parse --git-common-dir)/hooks
  if [ -n "$own" ]; then
    notice="core.hooksPath is $(git config --get core.hooksPath), so the pre-push check that refuses a branch behind origin/main is not installed. Before each push, run git fetch origin +refs/heads/main:refs/remotes/origin/main && { git merge-base --is-ancestor refs/remotes/origin/main <local ref>; case \$? in 0) echo current;; 1) echo behind;; esac; } with <local ref> as the local side of the push (HEAD for HEAD:verify/<issue>) and read the word it prints; no word means the test failed."
  elif [ ! -e "$hooks/pre-push" ] || grep -q 'up-to-date rule' "$hooks/pre-push"; then
    mkdir -p "$hooks" && cp .githooks/pre-push "$hooks/pre-push" && chmod +x "$hooks/pre-push" \
      || notice="The pre-push check that refuses a branch behind origin/main could not be copied to $hooks/pre-push. Before each push, run git fetch origin +refs/heads/main:refs/remotes/origin/main && { git merge-base --is-ancestor refs/remotes/origin/main <local ref>; case \$? in 0) echo current;; 1) echo behind;; esac; } with <local ref> as the local side of the push (HEAD for HEAD:verify/<issue>) and read the word it prints; no word means the test failed."
  else
    notice="$hooks/pre-push is your own, so the pre-push check that refuses a branch behind origin/main is not installed. Before each push, run git fetch origin +refs/heads/main:refs/remotes/origin/main && { git merge-base --is-ancestor refs/remotes/origin/main <local ref>; case \$? in 0) echo current;; 1) echo behind;; esac; } with <local ref> as the local side of the push (HEAD for HEAD:verify/<issue>) and read the word it prints; no word means the test failed."
  fi
  unheld=
  if [ -n "$own" ]; then
    unheld="is not installed either"
  elif [ ! -e "$hooks/pre-commit" ] || grep -q 'Work is committed on main' "$hooks/pre-commit"; then
    mkdir -p "$hooks" && cp .githooks/pre-commit "$hooks/pre-commit" && chmod +x "$hooks/pre-commit" \
      || unheld="could not be copied to $hooks/pre-commit"
  else
    unheld="is not installed, since $hooks/pre-commit is your own"
  fi
  [ -z "$unheld" ] || notice="$notice${notice:+ }The check that refuses a commit on no branch $unheld. Before each commit, git branch --show-current must print a branch."
fi
command -v direnv >/dev/null || tell "direnv not found, so Node is not pinned to .nvmrc. Install direnv, run direnv allow, and restart the session."
# direnv writes no export when the inherited DIRENV_* say this .envrc is already loaded, as they do in a terminal with its hook.
error=$(env -u DIRENV_DIR -u DIRENV_DIFF -u DIRENV_WATCHES -u DIRENV_FILE direnv export bash 2>&1 >"$CLAUDE_ENV_FILE.direnv") \
  || { rm -f "$CLAUDE_ENV_FILE.direnv"; tell "direnv could not load .envrc, so Node is not pinned to .nvmrc: $(printf %s "$error" | sed $'s/\x1b\[[0-9;]*m//g')"; }
cat "$CLAUDE_ENV_FILE.direnv" >>"$CLAUDE_ENV_FILE"
rm -f "$CLAUDE_ENV_FILE.direnv"
[ -z "$notice" ] || tell ""
