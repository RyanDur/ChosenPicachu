import {execFileSync, spawnSync} from 'node:child_process';
import {chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, test} from 'vitest';

describe('the hook that lints each file as it is written', () => {
  let scratch;
  let checkout;
  let env;
  const git = (...words) => execFileSync('git', ['-C', checkout, ...words], {env, stdio: 'pipe', encoding: 'utf8'});
  const script = (path, body) => {
    writeFileSync(path, body);
    chmodSync(path, 0o755);
  };
  const hears = event => spawnSync('bash', [resolve('.claude/lint-edit.sh')], {
    env: {...env, CLAUDE_PROJECT_DIR: checkout}, encoding: 'utf8',
    input: JSON.stringify({session_id: 'one', hook_event_name: event, tool_input: {}})
  });
  const linted = () => {
    const {status, stderr} = hears('PostToolUse');
    expect({status, stderr}).toMatchObject({status: 0});
    const heard = join(scratch, 'linted');
    return existsSync(heard) ? readFileSync(heard, 'utf8').trim().split('\n').filter(word => word.startsWith('src/')) : [];
  };

  beforeEach(() => {
    scratch = realpathSync(mkdtempSync(join(tmpdir(), 'lint-on-edit-')));
    checkout = join(scratch, 'checkout');
    const bin = join(scratch, 'bin');
    env = {
      PATH: `${bin}:${process.env.PATH}`, TMPDIR: scratch, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
      GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@b.c', GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@b.c'
    };
    mkdirSync(bin);
    script(join(bin, 'npx'), `#!/bin/sh\nprintf '%s\\n' "$@" >> '${scratch}/linted'\n`);
    script(join(bin, 'direnv'), '#!/bin/sh\nexit 1\n');
    mkdirSync(join(checkout, 'node_modules/.bin'), {recursive: true});
    script(join(checkout, 'node_modules/.bin/oxlint'), '#!/bin/sh\n');
    mkdirSync(join(checkout, 'src/Banner'), {recursive: true});
    mkdirSync(join(checkout, 'scripts'));
    copyFileSync(resolve('scripts/rulesByFile.mjs'), join(checkout, 'scripts/rulesByFile.mjs'));
    writeFileSync(join(checkout, '.gitignore'), 'node_modules\n');
    writeFileSync(join(checkout, 'src/Banner/news.ts'), 'one');
    git('init', '-q', '-b', 'main');
    git('add', '-A');
    git('commit', '-q', '-m', 'one', '--date', '2026-01-01T00:00:00Z');
    hears('SessionStart');
  });

  afterEach(() => rmSync(scratch, {recursive: true}));

  test('should lint a file written since the session began', () => {
    writeFileSync(join(checkout, 'src/Banner/sale.ts'), 'two');

    expect(linted()).toEqual(['src/Banner/sale.ts']);
  });

  test('should lint a file written and committed', () => {
    writeFileSync(join(checkout, 'src/Banner/sale.ts'), 'two');
    git('add', '-A');
    git('commit', '-q', '-m', 'two');

    expect(linted()).toContain('src/Banner/sale.ts');
  });

  test('should leave out a file git no longer lists', () => {
    writeFileSync(join(checkout, 'src/Banner/news.ts'), 'two');
    git('commit', '-q', '-a', '-m', 'two');
    git('rm', '-q', '--cached', 'src/Banner/news.ts');
    writeFileSync(join(checkout, '.gitignore'), 'node_modules\nsrc/Banner\n');
    git('commit', '-q', '-a', '-m', 'three');

    expect(linted()).toEqual([]);
  });

  test('should lint a file under its new name alone when a rename changes only the case of its folder', () => {
    writeFileSync(join(checkout, 'src/Banner/news.ts'), 'two');
    git('commit', '-q', '-a', '-m', 'two');
    git('mv', 'src/Banner', 'src/moving');
    git('mv', 'src/moving', 'src/banner');
    mkdirSync(join(checkout, 'src/Banner'), {recursive: true});
    writeFileSync(join(checkout, 'src/Banner/news.ts'), 'two');
    writeFileSync(join(checkout, '.gitignore'), 'node_modules\nsrc/Banner\n');
    git('commit', '-q', '-a', '-m', 'three');

    expect(linted()).toEqual(['src/banner/news.ts']);
  });
});
