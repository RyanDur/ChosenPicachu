const {defineConfig} = require('@playwright/test');
const {empty, has, maybe, not} = require('@ryandur/sand');

const {assertionPatience} = require('./e2e/__test_support/patience.json');
const devices = require('./e2e/__test_support/devices.json');
const rendersOnTheServer = process.env.STAGE_RENDER === 'on';
const stagePort = maybe(process.env.STAGE_PORT).orElse(rendersOnTheServer ? '4520' : '4517');
const stage = `http://localhost:${stagePort}/ChosenPicachu/`;
const smoke = '**/smoke.e2e.ts';
const browserless = '**/names.e2e.ts';
// WebKit stalls the next page load after a worker has run every a11y page
const a11y = '**/a11y.e2e.ts';
const readers = Object.entries(devices);
/** @param {string} reader */
const taggedFor = reader => new RegExp(`@${reader}(?![\\w-])`);
const taggedForAnyReader = taggedFor(`(${readers.map(([reader]) => reader).join('|')})`);
/** @typedef {import('@playwright/test').PlaywrightWorkerOptions['browserName']} BrowserName */
/** @type {{browserName: BrowserName, testIgnore: string | string[]}[]} */
const engines = [
  {browserName: 'chromium', testIgnore: smoke},
  {browserName: 'firefox', testIgnore: [smoke, browserless]},
  {browserName: 'webkit', testIgnore: [smoke, browserless, a11y]}
];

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
  projects: [
    ...engines.flatMap(({browserName, testIgnore}) => [
      {name: browserName, use: {browserName}, testIgnore, grepInvert: taggedForAnyReader},
      ...readers.map(([reader, device]) => ({
        name: `${browserName}, ${reader}`,
        use: {browserName, ...device},
        testIgnore,
        grep: taggedFor(reader)
      }))
    ]),
    {name: 'webkit-a11y', use: {browserName: 'webkit'}, testMatch: a11y}
  ]
});
