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
    expect(decidedFor(['src/pages/Home/__tests__/Home.spec.tsx', 'src/__test_support/blurFocusOnMoves.ts', 'AGENTS.md']))
      .toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for a script’s own spec', () =>
    expect(decidedFor(['scripts/__tests__/walk.spec.mjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for ESLint’s settings', () =>
    expect(decidedFor(['eslint.config.cjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for stylelint’s settings', () =>
    expect(decidedFor(['stylelint.config.cjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for oxlint’s settings', () =>
    expect(decidedFor(['.oxlintrc.json'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for a lint', () =>
    expect(decidedFor(['scripts/lint/page.mjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for the review', () =>
    expect(decidedFor(['scripts/review/ask.mjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for a git hook', () =>
    expect(decidedFor(['.githooks/pre-push'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for a session’s hook', () =>
    expect(decidedFor(['.claude/session-start.sh'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for another workflow', () =>
    expect(decidedFor(['.github/workflows/discuss.yml'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for the script that compares looks', () =>
    expect(decidedFor(['scripts/looks/before.mjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should run the tests and no journey for the script that names a file’s rules', () =>
    expect(decidedFor(['scripts/rulesByFile.mjs'])).toEqual({site: 'true', browsed: 'false'}));
  test('should walk the journeys when a file the site serves as it is changes', () =>
    expect(decidedFor(['public/favicon.svg'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the backend changes', () =>
    expect(decidedFor(['backend/users/core.ts'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when a patch to a package changes', () =>
    expect(decidedFor(['patches/msw+2.15.0.patch'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the lockfile changes', () =>
    expect(decidedFor(['package-lock.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the list of packages changes', () =>
    expect(decidedFor(['package.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the TypeScript settings change', () =>
    expect(decidedFor(['tsconfig.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the site’s own TypeScript settings change', () =>
    expect(decidedFor(['tsconfig.app.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when their own TypeScript settings change', () =>
    expect(decidedFor(['tsconfig.node.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the backend’s TypeScript settings change', () =>
    expect(decidedFor(['tsconfig.backend.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the build’s settings change', () =>
    expect(decidedFor(['vite.config.cjs'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the build’s environment changes', () =>
    expect(decidedFor(['.env.test'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the Node version changes', () =>
    expect(decidedFor(['.nvmrc'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when npm’s settings change', () =>
    expect(decidedFor(['.npmrc'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when a script the build runs changes', () =>
    expect(decidedFor(['scripts/prerender.mjs'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when a helper the build has just gained changes', () =>
    expect(decidedFor(['scripts/aHelperTheBuildGained.mjs'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the loader the scripts share changes', () =>
    expect(decidedFor(['scripts/node/importsLikeVite.mjs'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the workflow that builds the site changes', () =>
    expect(decidedFor(['.github/workflows/checks.yml'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the stage changes', () =>
    expect(decidedFor(['scripts/lighthouse/server.mjs'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the audits’ budgets change', () =>
    expect(decidedFor(['lighthouserc.json'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the script that walks the journeys changes', () =>
    expect(decidedFor(['scripts/playwright/walk.sh'])).toEqual({site: 'true', browsed: 'true'}));
  test('should walk the journeys when the journeys’ settings change', () =>
    expect(decidedFor(['playwright.config.cjs'])).toEqual({site: 'true', browsed: 'true'}));
  test('should run the tests and no journey for the report of the pages that changed', () =>
    expect(decidedFor(['scripts/pagesSummary.mjs'])).toEqual({site: 'true', browsed: 'false'}));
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
