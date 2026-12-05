import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {not} from '@ryandur/sand';
import {budgeted} from '../../e2e/pages';
import {slug, stage} from './audited.mjs';

// Which budgeted pages a pull request changes: each page is loaded from the pull request's build and from its
// base's, and a page whose files differ is audited. A page whose files are the same weighs what its base's did.

const here = dirname(fileURLToPath(import.meta.url));
const sitePath = '/ChosenPicachu/';

// A built asset's name carries a hash of its content, and a sample's link carries the commit it was built from. Both
// change with any commit while the page weighs the same, so both are blanked before two builds are compared.
const contentHash = /-[\w-]{8}(\.\w+)$/;
const builtCommit = /\/blob\/(?:[0-9a-f]{40}|main)\//g;

// Lighthouse audits as a phone; a desktop load is read too, so a file only a wide page asks for is not missed
const devices = [
  {viewport: {width: 412, height: 823}, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true},
  {viewport: {width: 1350, height: 940}}
];

const assetsOf = client => readdirSync(join(client, 'assets'));

const blanked = (text, assets) => assets
  .reduce((written, asset) => written.replaceAll(asset, asset.replace(contentHash, '$1')), text)
  .replace(builtCommit, '/blob/COMMIT/');

const fileOf = (client, address) => {
  const path = join(client, decodeURIComponent(new URL(address).pathname).slice(sitePath.length));
  return existsSync(path) && statSync(path).isDirectory() ? join(path, 'index.html') : path;
};

const served = (site, port) => new Promise((resolve, reject) => {
  const server = spawn('node', [join(here, 'server.mjs')], {env: {...process.env, STAGE_SITE: site, STAGE_PORT: String(port)}});
  server.stdout.on('data', chunk => String(chunk).includes('stub ready') && resolve(server));
  server.on('exit', code => reject(new Error(`the stage for ${site} stopped with ${code}`)));
});

// every same-site file the page fetched while it loaded and settled, the document first
const fetchedBy = async (browser, origin, path) => Promise.all(devices.map(async device => {
  const context = await browser.newContext(device);
  const page = await context.newPage();
  await page.goto(`${origin}${sitePath}${path}`, {waitUntil: 'networkidle'});
  const fetched = await page.evaluate(() => [location.href, ...performance.getEntriesByType('resource').map(({name}) => name)]);
  await context.close();
  return fetched.filter(address => address.startsWith(`${origin}${sitePath}`));
})).then(loads => [...new Set(loads.flat())]);

const fingerprint = (client, addresses) => {
  const assets = assetsOf(client);
  const files = addresses.map(address => fileOf(client, address)).filter(existsSync);
  const texts = files.map(file => blanked(readFileSync(file, 'utf8'), assets)).sort();
  return createHash('sha256').update(texts.join('\0')).digest('hex');
};

const sameOn = async (browser, builds, path) => {
  const [ofHead, ofBase] = await Promise.all(builds.map(async ({client, origin}) =>
    fingerprint(client, await fetchedBy(browser, origin, path))));
  return ofHead === ofBase;
};

export const changed = async (headClient, baseClient) => {
  const builds = [{client: headClient, port: 4517}, {client: baseClient, port: 4518}]
    .map(build => ({...build, origin: `http://localhost:${build.port}`}));
  const servers = await Promise.all(builds.map(({client, port}) => served(client, port)));
  const browser = await chromium.launch();
  try {
    const pages = budgeted();
    /** @type {(paths: string[]) => Promise<boolean[]>} one page at a time, so a slow runner isn't swamped */
    const sameEach = async paths => paths.length === 0 ? []
      : [await sameOn(browser, builds, paths[0]), ...await sameEach(paths.slice(1))];
    const same = await sameEach(pages.map(({path}) => path));
    return pages.filter((_, at) => not(same[at])).map(({name, path}) => ({page: slug(name), url: `${stage}${path}`}));
  } finally {
    await browser.close();
    servers.forEach(server => server.kill());
  }
};

if (import.meta.main) {
  const [headClient, baseClient] = process.argv.slice(2);
  process.stdout.write(JSON.stringify(await changed(headClient, baseClient)));
}
