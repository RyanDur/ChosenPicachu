import {execFileSync, spawnSync} from 'node:child_process';
import {chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, test} from 'vitest';

const walk = resolve('scripts/playwright/walk.sh');

describe('the walk a journeys job runs', () => {
  let checkout;
  const git = (...words) => execFileSync('git', ['-C', checkout, ...words], {stdio: 'pipe'});
  const commits = (file, message) => {
    writeFileSync(join(checkout, file), message);
    git('add', '-A');
    git('-c', 'user.name=a', '-c', 'user.email=a@b.c', 'commit', '-q', '-m', message);
    return git('rev-parse', 'HEAD').toString().trim();
  };
  const tracerSays = script => writeFileSync(join(checkout, 'scripts/playwright/journeysChanged.mjs'), script);
  const walks = (draft, base) => {
    const {status, stdout} = spawnSync('/bin/bash', [walk, 'webkit*', '1/2'], {
      cwd: checkout,
      env: {
        ...process.env,
        PATH: `${join(checkout, 'bin')}:${process.env.PATH}`,
        DRAFT: draft,
        BASE: base,
        RUNNER_TEMP: join(checkout, 'temp'),
        GITHUB_STEP_SUMMARY: join(checkout, 'summary')
      },
      encoding: 'utf8'
    });
    return {status, playwrightWas: stdout.trim()};
  };
  const summary = () => readFileSync(join(checkout, 'summary'), 'utf8');

  beforeEach(() => {
    checkout = realpathSync(mkdtempSync(join(tmpdir(), 'walk-')));
    mkdirSync(join(checkout, 'scripts/playwright'), {recursive: true});
    mkdirSync(join(checkout, 'bin'));
    mkdirSync(join(checkout, 'temp'));
    writeFileSync(join(checkout, 'summary'), '');
    writeFileSync(join(checkout, 'bin/npx'), '#!/bin/sh\necho "$@"\n');
    chmodSync(join(checkout, 'bin/npx'), 0o755);
    git('init', '-q');
  });

  afterEach(() => rmSync(checkout, {recursive: true}));

  test('should walk every journey of the shard when the pull request is ready', () => {
    expect(walks('false', '').playwrightWas)
      .toBe('playwright test --project=webkit* --shard=1/2 --reporter=line,json');
  });

  test('should walk none in a draft whose changes trace to none, and say so', () => {
    tracerSays('');
    const base = commits('a.txt', 'first');
    commits('b.txt', 'second');

    const {status, playwrightWas} = walks('true', base);

    expect(status).toBe(0);
    expect(playwrightWas).toBe('');
    expect(summary()).toContain('No changed file was traced to a journey');
  });

  test('should walk the one journey a draft traces to, though its name ends with no newline', () => {
    tracerSays("process.stdout.write('e2e/a.e2e.ts');");
    const base = commits('a.txt', 'first');
    commits('b.txt', 'second');

    expect(walks('true', base).playwrightWas)
      .toBe('playwright test e2e/a.e2e.ts --pass-with-no-tests --project=webkit* --shard=1/2 --reporter=line,json');
  });

  test('should fail a draft whose tracer fails', () => {
    tracerSays('process.exit(1);');
    const base = commits('a.txt', 'first');
    commits('b.txt', 'second');

    const {status, playwrightWas} = walks('true', base);

    expect(status).not.toBe(0);
    expect(playwrightWas).toBe('');
  });
});
