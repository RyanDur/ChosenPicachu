import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {maybe, not} from '@ryandur/sand';

/**
 * @param {string} client
 * @param {string} base
 * @return {{page: (html: string, rooms: string[]) => string, fallback: (html: string) => string}}
 */
export const pageLoading = (client, base) => {
  /** @type {Record<string, {file: string, imports?: string[]}>} */
  const manifest = JSON.parse(readFileSync(join(client, '.vite/manifest.json'), 'utf8'));

  /**
   * @param {string} chunk
   * @param {Set<string>} into
   * @return {Set<string>}
   */
  const withImports = (chunk, into) => {
    if (into.has(chunk)) return into;
    into.add(chunk);
    maybe(manifest[chunk].imports).orElse([]).forEach(imported => withImports(imported, into));
    return into;
  };

  /**
   * @param {string} html
   * @param {string} entry
   * @param {string[]} rooms
   * @return {string}
   */
  const loaded = (html, entry, rooms) => {
    const chunks = [entry, ...rooms.map(room => `src/${room}`)].reduce((into, chunk) => withImports(chunk, into), new Set());
    const preloads = [...chunks].map(chunk => `<link rel="modulepreload" href="${base}${manifest[chunk].file}"/>`);
    const sheet = `<link rel="stylesheet" href="${base}${manifest['style.css'].file}"/>`;
    const [head] = html.split('</head>');
    if (not(head.includes('<script '))) {
      throw new Error('The page has no script in its head for the style sheet to come before.');
    }
    return html
      // WebKit runs a module script while a style sheet still loads, and the router then turns off the browser's scroll
      // restoration before a reload has used it; a classic script below the sheet holds the page until the sheet is in
      .replace('<script ', `${sheet}<script `)
      .replace('</head>', `${preloads.join('')}</head>`)
      .replace('</body>', `<script type="module" src="${base}${manifest[entry].file}"></script></body>`);
  };

  return {
    page: (html, rooms) => loaded(html, 'src/entry.client.tsx', rooms),
    fallback: html => loaded(html, 'src/entry.fallback.tsx', [])
  };
};
