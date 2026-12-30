import {execFileSync, spawnSync} from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync
} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, test} from 'vitest';

describe('the hook that asks a commit for a branch', () => {
  const env = {
    PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_EDITOR: 'true',
    GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@b.c', GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@b.c'
  };
  let checkout;
  const git = (...words) => execFileSync('git', ['-C', checkout, ...words], {env, stdio: 'pipe', encoding: 'utf8'});
  const commits = (message, more = {}) => {
    const {status, stderr} = spawnSync('git', ['-C', checkout, 'commit', '--allow-empty', '-m', message],
      {env: {...env, ...more}, encoding: 'utf8'});
    return {isRefused: status !== 0, said: stderr};
  };

  beforeEach(() => {
    checkout = realpathSync(mkdtempSync(join(tmpdir(), 'commit-needs-a-branch-')));
    git('init', '-q', '-b', 'main');
    copyFileSync(resolve('.githooks/pre-commit'), join(checkout, '.git/hooks/pre-commit'));
    writeFileSync(join(checkout, 'a.txt'), 'one');
    git('add', '-A');
    git('commit', '-q', '-m', 'one');
  });

  afterEach(() => rmSync(checkout, {recursive: true}));

  test('should let a commit through on a branch', () => {
    expect(commits('two').isRefused).toBe(false);
  });

  test('should refuse a commit on a detached HEAD, and say how to get back to main', () => {
    git('checkout', '-q', '--detach');

    const {isRefused, said} = commits('two');

    expect(isRefused).toBe(true);
    expect(said).toContain('git switch -C main');
  });

  test('should let a commit through while a rebase is stopped for it', () => {
    spawnSync('git', ['-C', checkout, 'rebase', '--root', '--exec', 'false'], {env});

    expect(git('branch', '--show-current').trim()).toBe('');
    expect(commits('between').isRefused).toBe(false);
  });

  test('should leave a run of CI alone, which checks out a commit', () => {
    git('checkout', '-q', '--detach');

    expect(commits('two', {CI: 'true'}).isRefused).toBe(false);
  });
});

describe('the session start that installs it', () => {
  const env = {PATH: process.env.PATH, HOME: process.env.HOME, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null'};
  let checkout;
  const installed = () => join(checkout, '.git/hooks/pre-commit');
  const ours = readFileSync(resolve('.githooks/pre-commit'), 'utf8');
  const sessionStarts = () => spawnSync('bash', [resolve('.claude/session-start.sh')],
    {cwd: checkout, env: {...env, CLAUDE_ENV_FILE: join(checkout, 'session.env')}, encoding: 'utf8'}).stdout;

  beforeEach(() => {
    checkout = realpathSync(mkdtempSync(join(tmpdir(), 'session-start-')));
    execFileSync('git', ['init', '-q', '-b', 'main', checkout], {env});
    mkdirSync(join(checkout, '.githooks'));
    ['pre-commit', 'pre-push'].forEach(hook => copyFileSync(resolve('.githooks', hook), join(checkout, '.githooks', hook)));
    mkdirSync(join(checkout, '.git/hooks'), {recursive: true});
  });

  afterEach(() => rmSync(checkout, {recursive: true}));

  test('should install the hook where there is none', () => {
    const said = sessionStarts();

    expect(readFileSync(installed(), 'utf8')).toBe(ours);
    expect(said).not.toContain('refuses a commit on no branch');
  });

  test('should replace an older copy of the hook', () => {
    sessionStarts();
    writeFileSync(installed(), `${readFileSync(installed(), 'utf8')}# older\n`);

    sessionStarts();

    expect(readFileSync(installed(), 'utf8')).toBe(ours);
  });

  test('should leave a hook of the person\'s own, and say what goes unchecked', () => {
    writeFileSync(installed(), '#!/bin/sh\n');

    const said = sessionStarts();

    expect(readFileSync(installed(), 'utf8')).toBe('#!/bin/sh\n');
    expect(said).toContain('git branch --show-current must print a branch');
  });

  test('should install nothing past a hooks path of the person\'s own, and say so', () => {
    execFileSync('git', ['-C', checkout, 'config', 'core.hooksPath', 'elsewhere'], {env});

    const said = sessionStarts();

    expect(existsSync(installed())).toBe(false);
    expect(said).toContain('git branch --show-current must print a branch');
  });
});
