import {execFileSync} from 'node:child_process';
import {chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parse} from 'yaml';

/** @typedef {Record<string, string>} Settings */
/** @typedef {{name?: string, run?: string, env?: Settings}} Step */
/** @typedef {{jobs: Record<string, {env: Settings, steps: Step[]}>}} Workflow */

/**
 * @param {string} name
 * @return {Workflow}
 */
const workflow = name => parse(readFileSync(`.github/workflows/${name}`, 'utf8'));
const siteSettings = env => Object.fromEntries(Object.entries(env).filter(([name]) => name.startsWith('VITE_')));

test('the Pages report builds the site with the settings the build job builds it with', () => {
  const build = workflow('checks.yml').jobs.build;
  const built = {...build.env, ...build.steps.find(({name}) => name === 'Build').env};

  expect(siteSettings(workflow('pages.yml').jobs.pages.env)).toEqual(siteSettings(built));
});

test('the audit builds the base with the settings the build job builds the head with', () => {
  const build = workflow('checks.yml').jobs.build;
  const built = {...build.env, ...build.steps.find(({name}) => name === 'Build').env};

  expect(siteSettings(workflow('checks.yml').jobs.audited.env)).toEqual(siteSettings(built));
});

describe('a pull request that audits every page', () => {
  const choosing = workflow('checks.yml').jobs.audited.steps.map(({run}) => run ?? '').join('\n');
  const [, measuring] = choosing.match(/grep -qE '([^']+)'/) ?? [];
  const auditsEveryPage = path => new RegExp(measuring).test(path);

  test('should audit every page when the budgets change', () => expect(auditsEveryPage('lighthouserc.json')).toBe(true));
  test('should audit every page when the list of pages changes', () => expect(auditsEveryPage('e2e/pages.ts')).toBe(true));
  test('should audit every page when the audit scripts change', () =>
    expect(auditsEveryPage('scripts/lighthouse/changed.mjs')).toBe(true));
  test('should audit every page when the lockfile changes', () => expect(auditsEveryPage('package-lock.json')).toBe(true));
  test('should audit every page when a patch changes', () => expect(auditsEveryPage('patches/react.patch')).toBe(true));
  test('should audit every page when the Node version changes', () => expect(auditsEveryPage('.nvmrc')).toBe(true));
  test('should audit every page when this workflow changes', () =>
    expect(auditsEveryPage('.github/workflows/checks.yml')).toBe(true));
  test('should compare pages when only the site changes', () => expect(auditsEveryPage('src/pages/Home.tsx')).toBe(false));
  test('should compare pages when a file only shares a name with the budgets', () =>
    expect(auditsEveryPage('docs/lighthouserc.json')).toBe(false));
});

describe('what a pull request changes', () => {
  /**
   * Runs the workflow's own step, with a gh that answers with the files given.
   * @param {string[]} files
   */
  const decidedFor = files => {
    const folder = mkdtempSync(join(tmpdir(), 'changes-'));
    const gh = join(folder, 'gh');
    const output = join(folder, 'output');
    writeFileSync(gh, `#!/bin/sh\nprintf '%s\\n' ${files.map(file => `'${file}'`).join(' ')}\n`);
    chmodSync(gh, 0o755);
    execFileSync('bash', ['-e', '-c', workflow('checks.yml').jobs.changes.steps[0].run],
      {env: {PATH: `${folder}:${process.env.PATH}`, GITHUB_OUTPUT: output}});
    const decided = Object.fromEntries(readFileSync(output, 'utf8').trim().split('\n').map(line => line.split('=')));
    rmSync(folder, {recursive: true});
    return decided;
  };

  test('should run neither the tests nor the journeys for documents alone', () =>
    expect(decidedFor(['AGENTS.md', 'docs/contexts.md'])).toEqual({site: 'false', browsed: 'false'}));
  test('should run the tests and no journey for a spec, its support and a document', () =>
    expect(decidedFor(['src/pages/Home/__tests__/Home.spec.tsx', 'src/__test_support/focus.ts', 'AGENTS.md']))
      .toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for a script’s own spec', () =>
    expect(decidedFor(['scripts/__tests__/walk.spec.mjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for the lints, the review, the hooks and the other workflows', () =>
    expect(decidedFor(['eslint.config.cjs', 'stylelint.config.cjs', 'scripts/lint/page.mjs', 'scripts/review/ask.mjs',
      '.githooks/pre-push', '.claude/session-start.sh', '.github/workflows/discuss.yml', '.oxlintrc.json', 'scripts/looks/before.mjs', 'scripts/rulesByFile.mjs']))
      .toEqual({site: 'true', browsed: 'false'}));
  test('should walk the journeys for each file the site is made from outside src', () =>
    expect(['public/favicon.svg', 'backend/users/core.ts', 'package-lock.json', 'vite.config.cjs', 'scripts/prerender.mjs',
      '.github/workflows/checks.yml', 'scripts/aHelperTheBuildGained.mjs']
      .filter(file => decidedFor([file, 'AGENTS.md']).browsed === 'false')).toEqual([]));
  test('should run the tests and no journey for the backend’s own spec', () =>
    expect(decidedFor(['backend/users/__tests__/users.spec.ts'])).toEqual({site: 'true', browsed: 'false'}));
  test('should walk the journeys once a file the site ships changes beside its spec', () =>
    expect(decidedFor(['src/pages/Home/__tests__/Home.spec.tsx', 'src/pages/Home/HomePage.tsx']))
      .toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when a journey’s own support changes', () =>
    expect(decidedFor(['e2e/__test_support/sortableList.ts'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when GitHub names no file', () =>
    expect(decidedFor([''])).toEqual({site: 'true', browsed: 'true'}));
});
