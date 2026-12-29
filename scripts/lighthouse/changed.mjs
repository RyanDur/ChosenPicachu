import {chromium} from '@playwright/test';
import {has, maybe} from '@ryandur/sand';
import {spawn} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {audited, stage} from './audited.mjs';
import {bothWays} from './bothWays.mjs';
import {comparisonReport} from './comparisonReport.mjs';
import {pageFiles} from './pageFiles.mjs';
import {pageQuiet} from './pageQuiet.mjs';
import {pagesToAudit} from './pagesToAudit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const {sitePath} = pageFiles;

const phoneAndDesktop = [
  {viewport: {width: 412, height: 823}, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true},
  {viewport: {width: 1350, height: 940}}
];

const pagesAtOnce = 4;
const stageStartMilliseconds = 60_000;

const served = (site, port) => new Promise((resolve, reject) => {
  const server = spawn('node', [join(here, 'server.mjs')], {
    env: {...process.env, STAGE_SITE: site, STAGE_PORT: String(port)},
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const late = setTimeout(() => {
    server.kill();
    reject(new Error(`the stage for ${site} was not ready in ${stageStartMilliseconds} ms`));
  }, stageStartMilliseconds);
  server.stdout.on('data', chunk => String(chunk).includes('stub ready') && (clearTimeout(late), resolve(server)));
  server.on('exit', code => (clearTimeout(late), reject(new Error(`the stage for ${site} stopped with ${code}`))));
});

// The context's requests, unlike the page's resource timing, include the service worker's own script and are not
// cut off at the timing buffer's 250 entries
const loadedOn = async (browser, {client, origin}, path) => {
  const loads = await Promise.all(phoneAndDesktop.map(async device => {
    const context = await browser.newContext(device);
    /** @type {string[]} */
    const asked = [];
    /** @type {string[]} */
    const answered = [];
    context.on('request', request => asked.push(request.url()));
    context.on('requestfinished', request => answered.push(request.url()));
    context.on('requestfailed', request => answered.push(request.url()));
    const page = await context.newPage();
    await page.goto(`${origin}${sitePath}${path}`, {waitUntil: 'networkidle'});
    const quiet = await pageQuiet.reached({asked, answered}, milliseconds => page.waitForTimeout(milliseconds));
    await context.close();
    return {quiet, addresses: asked.filter(address => address.startsWith(`${origin}${sitePath}`))};
  }));
  return {
    client,
    addresses: [...new Set(loads.flatMap(({addresses}) => addresses))],
    quiet: loads.every(({quiet}) => quiet)
  };
};

const timed = async work => {
  const started = performance.now();
  return {found: await work(), milliseconds: performance.now() - started};
};

const said = ({atOnce, inTurn, disagreed}) => {
  const summary = comparisonReport.summary({
    pages: atOnce.found.length,
    pagesAtOnce,
    atOnceMilliseconds: atOnce.milliseconds,
    inTurnMilliseconds: inTurn.milliseconds
  });
  maybe(process.env.GITHUB_STEP_SUMMARY).map(file => appendFileSync(file, `${summary}\n`));
  // GitHub reads a warning from stderr as well as stdout
  if (has(disagreed)) console.error(comparisonReport.warning(disagreed.map(({page}) => page)));
};

export const changed = async (headClient, baseClient) => {
  const builds = [{client: headClient, port: 4517}, {client: baseClient, port: 4518}]
    .map(build => ({...build, origin: `http://localhost:${build.port}`}));
  const starting = builds.map(({client, port}) => served(client, port));
  const launching = chromium.launch();
  try {
    const [browser] = await Promise.all([launching, ...starting]);
    const compare = async page => {
      const [head, base] = await Promise.all(builds.map(build =>
        loadedOn(browser, build, page.url.slice(stage.length))));
      return {page, ...pageFiles.compared(head, base)};
    };
    const atOnce = await timed(() => pagesToAudit.compared(audited(), compare, pagesAtOnce));
    const inTurn = await timed(() => pagesToAudit.compared(audited(), compare, 1));
    said({atOnce, inTurn, disagreed: bothWays.disagreed(atOnce.found, inTurn.found)});
    return bothWays.changed(atOnce.found, inTurn.found);
  } finally {
    await Promise.allSettled([launching.then(browser => browser.close())]);
    (await Promise.allSettled(starting)).forEach(start => start.status === 'fulfilled' && start.value.kill());
  }
};

if (import.meta.main) {
  const [headClient, baseClient] = process.argv.slice(2);
  process.stdout.write(JSON.stringify(await changed(headClient, baseClient)));
}
