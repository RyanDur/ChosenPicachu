import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {maybe} from '@ryandur/sand';
import {recordedAddress} from '../recordedAddress.mjs';
import {replies} from './replies.mjs';

/** @typedef {import('@ryandur/sand').Maybe<import('./replies.mjs').Reply>} FoundReply */

const fixtures = join(import.meta.dirname, '..', 'fixtures');

/** @type {(name: string) => any} */
const read = name => JSON.parse(readFileSync(join(fixtures, name), 'utf8'));

const rest = new Map(read('rest.json').map(({key, ...entry}) => [key, entry]));

/** @type {(names: string[]) => FoundReply} */
const firstPicture = names => maybe(names.map(name => join(fixtures, 'assets', name)).find(existsSync))
  .map(file => replies.plain(200, readFileSync(file), 'image/jpeg'));

/** @type {(url: string) => FoundReply} */
const pictureFacts = url => /^\/(aic|vam)-image\/[^/]+\/info\.json$/.test(url)
  ? maybe(replies.plain(200, '{}', 'application/json'))
  : maybe();

/** @type {(url: string) => FoundReply} */
const recordedPicture = url => maybe(url.match(/^\/vam-image\/(\d+)\/full\/!(\d+),/))
  .mBind(([, id, width]) => firstPicture([`vam-${id}-${width}.jpg`, `vam-${id}-800.jpg`]));

/**
 * The recording keeps the V&A's pictures alone, so one of them stands in for the other museums'.
 * @type {(url: string) => FoundReply}
 */
const standInPicture = url => /^\/(harvard|cleveland)-image\//.test(url) ? firstPicture(['vam-0-800.jpg']) : maybe();

/** @type {(url: string) => FoundReply} */
const recordedAnswer = url => maybe(rest.get(recordedAddress(url)))
  .map(({contentType, body}) => replies.compressed(200, body, contentType));

/** @type {(url: string) => FoundReply} */
const replyTo = url => pictureFacts(url)
  .or(() => recordedPicture(url))
  .or(() => standInPicture(url))
  .or(() => recordedAnswer(url));

export const recordings = {read, replyTo};
