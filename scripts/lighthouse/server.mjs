import {createServer} from 'node:http';
import {join, resolve} from 'node:path';
import {text} from 'node:stream/consumers';
import {gzipSync} from 'node:zlib';
import {maybe, not} from '@ryandur/sand';
import {feedbackThreads, recordings, replies, siteFiles, sitePages, tradeFeed} from './stage/index.mjs';
import {stageEnvironment} from './stageEnvironment.mjs';

/** @typedef {import('./stage/replies.mjs').Reply} Reply */

const port = Number(maybe(process.env.STAGE_PORT).orElse(4517));
const site = resolve(maybe(process.env.STAGE_SITE).orElse(join(import.meta.dirname, '../../build/client')));
const pages = process.env.STAGE_RENDER === 'on' ? await sitePages.rendered(site) : sitePages.filed(site);

/** @type {(url: string) => import('@ryandur/sand').Maybe<Reply>} */
const environmentReply = url => url.split('?')[0].endsWith('/env.js')
  ? maybe(replies.compressed(200,
    `window.__environment = ${JSON.stringify(stageEnvironment(server.address().port))};`, 'text/javascript'))
  : maybe();

/** @type {(url: string, path: string) => import('@ryandur/sand').Maybe<Reply>} */
const slashReply = (url, path) => not(path.endsWith('/')) && pages.isOne(path)
  ? maybe(replies.movedTo(url.replace(/(?=\?)|$/, '/')))
  : maybe();

/** @type {(url: string) => Promise<Reply>} */
const replyTo = async url => {
  const path = url.replace(/^\/ChosenPicachu/, '').split('?')[0];
  return environmentReply(url)
    .or(() => recordings.replyTo(url))
    .or(() => siteFiles.replyTo(site, path))
    .or(() => slashReply(url, path))
    .either(reply => reply, () => sitePages.replyTo(pages, path));
};

/** @type {(request: import('node:http').IncomingMessage) => Promise<Reply>} */
const answerTo = async request => {
  const url = maybe(request.url).orElse('/');
  return request.method === 'POST' && url === '/feedback-graphql'
    ? feedbackThreads.replyTo(await text(request))
    : replyTo(url);
};

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 */
const answers = async (request, response) => {
  const {status, body, headers, compresses} = await answerTo(request);
  const zips = compresses && maybe(request.headers['accept-encoding']).orElse('').includes('gzip');
  response.writeHead(status, zips ? {...headers, 'content-encoding': 'gzip'} : headers);
  response.end(zips ? gzipSync(body) : body);
};

const server = createServer((request, response) => {
  answers(request, response).catch(error => {
    console.error(`the stage could not answer ${request.url}`, error);
    response.destroy();
  });
});
tradeFeed.replayedOn(server);
server.listen(port, () => console.log(`stub ready on ${server.address().port}`));
