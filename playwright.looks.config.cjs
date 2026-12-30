const {defineConfig} = require('@playwright/test');
const {maybe} = require('@ryandur/sand');

const unnamed = () => {
  throw new Error('LOOKS_BEFORE names the build to compare against: node scripts/looksBaseline.mjs main');
};

const before = maybe(process.env.LOOKS_BEFORE).or(unnamed).orElse('');

module.exports = defineConfig({
  testDir: './e2e/looks',
  testMatch: '**/*.looks.ts',
  retries: 0,
  fullyParallel: true,
  timeout: 300_000,
  use: {contextOptions: {reducedMotion: 'reduce'}},
  webServer: [
    {command: 'node scripts/lighthouse/server.mjs', env: {STAGE_PORT: '4530', STAGE_SITE: before}, url: 'http://localhost:4530/ChosenPicachu/', reuseExistingServer: false},
    {command: 'node scripts/lighthouse/server.mjs', env: {STAGE_PORT: '4531'}, url: 'http://localhost:4531/ChosenPicachu/', reuseExistingServer: false}
  ],
  projects: [
    {name: 'chromium', use: {browserName: 'chromium'}},
    {name: 'firefox', use: {browserName: 'firefox'}},
    {name: 'webkit', use: {browserName: 'webkit'}}
  ]
});
