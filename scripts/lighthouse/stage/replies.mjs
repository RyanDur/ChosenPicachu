/**
 * @typedef {object} Reply
 * @property {number} status
 * @property {string | Buffer} body
 * @property {Record<string, string>} headers
 * @property {boolean} compresses whether it goes gzipped to a browser that takes gzip
 */

const published = 'public, max-age=600';

/** @type {(status: number, body: string | Buffer, contentType: string, caching?: string) => Reply} */
const plain = (status, body, contentType, caching = published) =>
  ({status, body, headers: {'content-type': contentType, 'cache-control': caching}, compresses: false});

/** @type {(status: number, body: string | Buffer, contentType: string, caching?: string) => Reply} */
const compressed = (status, body, contentType, caching = published) =>
  ({...plain(status, body, contentType, caching), compresses: true});

/** @type {() => Reply} */
const notFound = () => plain(404, 'not found', 'text/plain');

/** @type {(location: string) => Reply} */
const movedTo = location => ({status: 301, body: '', headers: {location}, compresses: false});

export const replies = {published, plain, compressed, notFound, movedTo};
