import {existsSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {not} from '@ryandur/sand';
import {pageLoading} from '../../pageLoading.mjs';
import {replies} from './replies.mjs';

/**
 * @typedef {object} SitePages
 * @property {(path: string) => boolean} isOne
 * @property {(path: string) => Promise<{status: number, html: string | Buffer}>} answer
 * @property {string} caching
 */

const drawnFresh = 'no-store';

/** @type {(site: string) => SitePages} */
const filed = site => ({
  isOne: path => existsSync(join(site, path)) && statSync(join(site, path)).isDirectory(),
  answer: async path => {
    const entry = join(site, path, 'index.html');
    return existsSync(entry)
      ? {status: 200, html: readFileSync(entry)}
      : {status: 404, html: readFileSync(join(site, '404.html'))};
  },
  caching: replies.published
});

/** @type {(site: string) => Promise<SitePages>} */
const rendered = async site => {
  const {prerender} = await import(pathToFileURL(join(site, '../server/entry.server.js')).href);
  const loading = pageLoading(site, '/ChosenPicachu/');
  return {
    isOne: path => prerender.pages.includes(`${path}/`),
    answer: async path => {
      if (not(prerender.pages.includes(path))) {
        return {status: 404, html: loading.fallback(await prerender.fallback())};
      }
      const {html, rooms} = await prerender.page(path);
      return {status: 200, html: loading.page(html, rooms)};
    },
    caching: drawnFresh
  };
};

/** @type {(pages: SitePages, path: string) => Promise<import('./replies.mjs').Reply>} */
const replyTo = (pages, path) => pages.answer(path).then(
  ({status, html}) => replies.compressed(status, html, 'text/html', pages.caching),
  error => {
    console.error(`the stage could not draw ${path}`, error);
    return replies.plain(500, String(error), 'text/plain', drawnFresh);
  });

export const sitePages = {filed, rendered, replyTo};
