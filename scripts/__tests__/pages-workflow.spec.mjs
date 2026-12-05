import {readFileSync} from 'node:fs';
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

test('the Pages report builds the site with the settings build_test builds it with', () => {
  const buildTest = workflow('checks.yml').jobs.build_test;
  const built = {...buildTest.env, ...buildTest.steps.find(({name}) => name === 'Build').env};

  expect(siteSettings(workflow('pages.yml').jobs.pages.env)).toEqual(siteSettings(built));
});

test('the audit builds the base with the settings build_test builds the head with', () => {
  const buildTest = workflow('checks.yml').jobs.build_test;
  const built = {...buildTest.env, ...buildTest.steps.find(({name}) => name === 'Build').env};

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
