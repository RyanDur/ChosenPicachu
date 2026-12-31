import {existsSync, readFileSync, statSync} from 'node:fs';
import {extname, join} from 'node:path';
import {maybe} from '@ryandur/sand';
import {replies} from './replies.mjs';

/** @type {Record<string, string>} */
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.txt': 'text/plain',
  '.woff2': 'font/woff2', '.map': 'application/json'
};
const compressible = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.map']);

/** @type {(site: string, path: string) => import('@ryandur/sand').Maybe<import('./replies.mjs').Reply>} */
const replyTo = (site, path) => {
  if (path.split('/').includes('..')) return maybe(replies.notFound());
  const file = join(site, path);
  const kind = extname(file);
  if (existsSync(file) && statSync(file).isFile()) {
    const reply = compressible.has(kind) ? replies.compressed : replies.plain;
    return maybe(reply(200, readFileSync(file), maybe(types[kind]).orElse('application/octet-stream')));
  }
  return kind === '' ? maybe() : maybe(replies.notFound());
};

export const siteFiles = {replyTo};
