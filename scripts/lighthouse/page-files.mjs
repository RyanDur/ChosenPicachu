import {existsSync, statSync} from 'node:fs';
import {join} from 'node:path';

const sitePath = '/ChosenPicachu/';

// A built asset's name carries a hash of its content, and a sample's link carries the commit it was built from. Both
// change with any commit while the page weighs the same, so both are blanked before two builds are compared.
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
const fileOf = (client, address) => {
  const path = join(client, decodeURIComponent(new URL(address).pathname).slice(sitePath.length));
  return existsSync(path) && statSync(path).isDirectory() ? join(path, 'index.html') : path;
};

export const pageFiles = {sitePath, blanked, fileOf};
