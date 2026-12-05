import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';

const sitePath = '/ChosenPicachu/';

// The bundler names each asset with a hash of its content, which moves whenever anything it imports moves
const contentHash = /-[\w-]{8}(\.\w+)$/;
const builtCommit = /RyanDur\/ChosenPicachu\/blob\/[0-9a-f]{40}\//g;

/**
 * @param {string} text
 * @param {readonly string[]} assets
 * @returns {string}
 */
const blanked = (text, assets) => assets
  .reduce((written, asset) => written.replaceAll(asset, asset.replace(contentHash, '$1')), text)
  .replace(builtCommit, 'RyanDur/ChosenPicachu/blob/COMMIT/');

/**
 * @param {string} client
 * @param {string} address
 * @returns {string}
 */
const servedFor = (client, address) => {
  const path = join(client, decodeURIComponent(new URL(address).pathname).slice(sitePath.length));
  return existsSync(path) && statSync(path).isDirectory() ? join(path, 'index.html') : path;
};

/**
 * @param {string} client
 * @param {readonly string[]} addresses
 * @returns {string}
 */
const fingerprint = (client, addresses) => {
  const assets = readdirSync(join(client, 'assets'));
  const files = addresses.map(address => servedFor(client, address)).filter(existsSync);
  const texts = files.map(file => blanked(readFileSync(file, 'utf8'), assets)).sort();
  return createHash('sha256').update(texts.join('\0')).digest('hex');
};

export const pageFiles = {sitePath, blanked, servedFor, fingerprint};
