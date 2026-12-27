import {chromium} from '@playwright/test';
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {empty, maybe, not} from '@ryandur/sand';
import {recordedAddress} from './recorded-address.mjs';

const site = 'https://ryandur.github.io/ChosenPicachu/';
const fixtures = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');
const assetCap = 6;
const frameCap = 120;

const localized = {
  'https://api.vam.ac.uk/v2': '/vam',
  'https://api.artic.edu/api/v1/artworks': '/aic',
  'https://api.harvardartmuseums.org/object': '/harvard',
  'https://openaccess-api.clevelandart.org/api/artworks': '/cleveland',
  'https://api.exchange.coinbase.com': '/trade-history'
};

const pictures = {
  'https://nrs.harvard.edu': '/harvard-image',
  'https://openaccess-cdn.clevelandart.org': '/cleveland-image'
};

const rest = new Map();
const frames = [];

const browser = await chromium.launch();
const page = await browser.newPage();

const bodiesRead = [];
const bodiesStored = () => Promise.all(bodiesRead.splice(0));
const store = async (key, response) => rest.set(key, {
  contentType: maybe(response.headers()['content-type']).orElse('application/json'),
  body: await response.text()
});

page.on('response', response => {
  const url = response.url();
  const prefix = Object.keys(localized).find(domain => url.startsWith(domain));
  if (empty(prefix) || not(response.ok())) return;
  bodiesRead.push(store(recordedAddress(url.replace(prefix, localized[prefix])), response));
});

let framing = false;
page.on('websocket', socket => {
  if (not(framing)) return;
  socket.on('framereceived', frame => {
    if (frames.length < frameCap) frames.push(frame.payload.toString());
  });
});

console.log('recording the gallery…');
await page.goto(`${site}gallery/?gallery-tab=vam`);
await page.waitForSelector('figure img', {timeout: 30_000});
await page.waitForTimeout(2000);

console.log('recording a piece…');
await page.goto(`${site}gallery/O9138?gallery-tab=vam`);
await page.waitForSelector('figure.art-work img', {timeout: 30_000});
await page.waitForTimeout(2000);

console.log('recording the candles before the feed, so the replayed trades come after them…');
const candlesOf = granularity => page.waitForResponse(response => {
  const address = new URL(response.url());
  return address.pathname.endsWith('/candles') && address.searchParams.get('granularity') === String(granularity) && response.ok();
}, {timeout: 30_000});
const minuteCandles = candlesOf(60);
await page.goto(`${site}demos/charts/the-workspace/?demos-charts=candles`);
await minuteCandles;
for (const {period, granularity} of [{period: 'day', granularity: 3600}, {period: 'week', granularity: 21600}]) {
  const periodCandles = candlesOf(granularity);
  await page.getByRole('button', {name: /^candle period/}).click();
  await page.getByRole('button', {name: period, exact: true}).click();
  await periodCandles;
}
await bodiesStored();

console.log('recording the feed…');
framing = true;
await page.goto(`${site}demos/tables/resize/`);
await page.waitForSelector('table th', {timeout: 30_000});
await page.waitForTimeout(6000);

await page.goto(`${site}demos/drag-and-drop/the-same-moves-from-the-keyboard/`);
await page.waitForSelector('.sortable-list .draggable', {timeout: 30_000});
await page.waitForTimeout(2000);
await bodiesStored();

await browser.close();

console.log('localizing the gallery images…');
mkdirSync(join(fixtures, 'assets'), {recursive: true});
const bases = new Map();
for (const entry of rest.values()) {
  for (const [, base] of entry.body.matchAll(/"(https:\/\/framemark\.vam\.ac\.uk\/collections\/[^"]*?\/)"/g)) {
    if (not(bases.has(base))) bases.set(base, bases.size % assetCap);
  }
}
for (const [base, slot] of [...bases].filter(([, slot], at) => at < assetCap && slot === at)) {
  for (const size of [400, 800]) {
    const image = await fetch(`${base}full/!${size},${size}/0/default.jpg`);
    writeFileSync(join(fixtures, 'assets', `vam-${slot}-${size}.jpg`),
      Buffer.from(await image.arrayBuffer()));
  }
}
for (const [key, entry] of rest) {
  for (const [base, slot] of bases) {
    const asset = base.split('/').at(-2);
    entry.body = entry.body.replaceAll(base, `/vam-image/${slot}/`).replaceAll(`"${asset}"`, `"${slot}"`);
  }
  for (const [server, path] of Object.entries(pictures)) {
    entry.body = entry.body.replaceAll(server, path);
  }
  rest.set(key, entry);
}

writeFileSync(join(fixtures, 'rest.json'),
  JSON.stringify([...rest].map(([key, entry]) => ({key, ...entry})), null, 2));
writeFileSync(join(fixtures, 'frames.json'), JSON.stringify(frames, null, 2));
console.log(`recorded ${rest.size} responses, ${frames.length} frames, ${Math.min(bases.size, assetCap)} images`);
