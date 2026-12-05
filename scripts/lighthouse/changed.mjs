import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {empty, not} from '@ryandur/sand';
import {budgeted} from '../../e2e/pages';
import {audited} from './audited.mjs';
import {pageFiles} from './page-files.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const {sitePath} = pageFiles;

const phoneAndDesktop = [
  {viewport: {width: 412, height: 823}, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true},
  {viewport: {width: 1350, height: 940}}
];

// Lighthouse waits on a throttled phone for a longer quiet than Playwright's half second, so a chunk that a timer or a
// slow fixture asks for late would be missed without a second settle
const lateChunks = 3000;

const served = (site, port) => new Promise((resolve, reject) => {
  const server = spawn('node', [join(here, 'server.mjs')], {env: {...process.env, STAGE_SITE: site, STAGE_PORT: String(port)}});
  server.stdout.on('data', chunk => String(chunk).includes('stub ready') && resolve(server));
  server.on('exit', code => reject(new Error(`the stage for ${site} stopped with ${code}`)));
});

// The context's requests, unlike the page's resource timing, include the service worker's own script and are not
// cut off at the timing buffer's 250 entries
const sameSiteFetchedBy = async (browser, origin, path) => Promise.all(phoneAndDesktop.map(async device => {
  const context = await browser.newContext(device);
  /** @type {string[]} */
  const requested = [];
  context.on('request', request => requested.push(request.url()));
  const page = await context.newPage();
  await page.goto(`${origin}${sitePath}${path}`, {waitUntil: 'networkidle'});
  await page.waitForTimeout(lateChunks);
  await page.waitForLoadState('networkidle');
  await context.close();
  return requested.filter(address => address.startsWith(`${origin}${sitePath}`));
})).then(loads => [...new Set(loads.flat())]);

const fingerprint = (client, addresses) => {
  const assets = readdirSync(join(client, 'assets'));
  const files = addresses.map(address => pageFiles.fileOf(client, address)).filter(existsSync);
  const texts = files.map(file => pageFiles.blanked(readFileSync(file, 'utf8'), assets)).sort();
  return createHash('sha256').update(texts.join('\0')).digest('hex');
};

const sameOn = async (browser, builds, path) => {
  const [ofHead, ofBase] = await Promise.all(builds.map(async ({client, origin}) =>
    fingerprint(client, await sameSiteFetchedBy(browser, origin, path))));
  return ofHead === ofBase;
};

export const changed = async (headClient, baseClient) => {
  const builds = [{client: headClient, port: 4517}, {client: baseClient, port: 4518}]
    .map(build => ({...build, origin: `http://localhost:${build.port}`}));
  const servers = await Promise.all(builds.map(({client, port}) => served(client, port)));
  const browser = await chromium.launch();
  try {
    const pages = budgeted();
    /** @type {(paths: string[]) => Promise<boolean[]>} */
    const sameInTurn = async paths => empty(paths) ? []
      : [await sameOn(browser, builds, paths[0]), ...await sameInTurn(paths.slice(1))];
    const same = await sameInTurn(pages.map(({path}) => path));
    return audited().filter((_, at) => not(same[at]));
  } finally {
    await browser.close();
    servers.forEach(server => server.kill());
  }
};

if (import.meta.main) {
  const [headClient, baseClient] = process.argv.slice(2);
  process.stdout.write(JSON.stringify(await changed(headClient, baseClient)));
}
