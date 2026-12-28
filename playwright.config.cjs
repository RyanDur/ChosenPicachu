const {defineConfig} = require('@playwright/test');
const {empty, has, maybe, not} = require('@ryandur/sand');

const {assertionPatience} = require('./e2e/__test_support/patience.json');
const devices = require('./e2e/__test_support/devices.json');
const rendersOnTheServer = process.env.STAGE_RENDER === 'on';
const stagePort = maybe(process.env.STAGE_PORT).orElse(rendersOnTheServer ? '4520' : '4517');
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
const inThe = engine => engine === 'chromium' ? `(${tagged([engine])}|${untagged(engines)})` : tagged([engine]);
const onThisSite = rendersOnTheServer ? tagged(['serverRendered']) : '';
/**
 * A journey runs in the engines and on the devices its tags name: in Chromium when it names no engine, and at
 * Playwright's own size when it names no device.
 * @param {BrowserName} engine
 * @param {string} where
 */
const journeysFor = (engine, where) => new RegExp(`^${onThisSite}${inThe(engine)}${where}`);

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
    command: rendersOnTheServer ? 'node scripts/ssr.mjs' : 'node scripts/lighthouse/server.mjs',
    env: {STAGE_PORT: stagePort},
    url: stage,
    timeout: 120_000,
    reuseExistingServer: not(rendersOnTheServer) && empty(process.env.CI)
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
