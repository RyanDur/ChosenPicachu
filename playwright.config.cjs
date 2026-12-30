const {defineConfig} = require('@playwright/test');
const {empty, has, maybe, not} = require('@ryandur/sand');

const {assertionPatience} = require('./e2e/__test_support/patience.json');
const devices = require('./e2e/__test_support/devices.json');
const rendersOnServer = process.env.STAGE_RENDER === 'on';
const stagePort = maybe(process.env.STAGE_PORT).orElse(rendersOnServer ? '4520' : '4517');
const stage = `http://localhost:${stagePort}/ChosenPicachu/`;
const smoke = '**/smoke.e2e.ts';
/** @typedef {import('@playwright/test').PlaywrightWorkerOptions['browserName']} BrowserName */
/** @type {BrowserName[]} */
const engines = ['chromium', 'firefox', 'webkit'];
const readers = Object.entries(devices);
/** @param {string[]} tags */
const tagged = tags => `(?=.*@(${tags.join('|')})(?![\\w-]))`;
/** @param {string[]} tags */
const untagged = tags => `(?!.*@(${tags.join('|')})(?![\\w-]))`;
/** @param {BrowserName} engine */
const engineTagPattern = engine => engine === 'chromium' ? '' : tagged([engine]);
const onThisSite = rendersOnServer ? tagged(['serverRendered']) : '';
/**
 * @param {BrowserName} engine
 * @param {string} where
 */
const journeysFor = (engine, where) => new RegExp(`^${onThisSite}${engineTagPattern(engine)}${where}`);

module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  testIgnore: smoke,
  retries: 0,
  workers: has(process.env.CI) ? 2 : undefined,
  timeout: 60_000,
  expect: {timeout: assertionPatience},
  use: {
    baseURL: stage,
    // the browser asks the stage for every other site, and the stage refuses, so no journey leaves this machine
    proxy: {server: new URL(stage).origin, bypass: 'localhost, 127.0.0.1'},
    contextOptions: {reducedMotion: 'reduce'},
    trace: 'retain-on-failure'
  },
  webServer: {
    command: rendersOnServer ? 'node scripts/ssr.mjs' : 'node scripts/lighthouse/server.mjs',
    env: {STAGE_PORT: stagePort},
    url: stage,
    timeout: 120_000,
    reuseExistingServer: not(rendersOnServer) && empty(process.env.CI)
  },
  projects: engines.flatMap(browserName => [
    {name: browserName, use: {browserName}, grep: journeysFor(browserName, untagged(Object.keys(devices)))},
    ...readers.map(([reader, device]) => ({
      name: `${browserName}, ${reader}`,
      use: {browserName, ...device},
      grep: journeysFor(browserName, tagged([reader]))
    }))
  ])
});
