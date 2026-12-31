import {maybe} from '@ryandur/sand';
import {recordings} from './recordings.mjs';
import {replies} from './replies.mjs';

/** @type {{title: string}[]} */
const threads = recordings.read('threads.json');

/** @type {(asked: string) => import('@ryandur/sand').Maybe<string>} */
const searchIn = asked => {
  try {
    const search = JSON.parse(asked)?.variables?.search;
    return typeof search === 'string' ? maybe(search) : maybe();
  } catch {
    return maybe();
  }
};

/** @type {(search: string) => {search: {nodes: {title: string}[]}}} */
const foundBy = search =>
  ({search: {nodes: threads.filter(({title}) => search.includes(title.slice(title.lastIndexOf('('))))}});

/** @type {(asked: string) => import('./replies.mjs').Reply} */
const replyTo = asked => searchIn(asked).either(
  search => replies.plain(200, JSON.stringify({data: foundBy(search)}), 'application/json'),
  () => replies.plain(501, 'the stage answers a search for a thread, and no other feedback', 'text/plain'));

export const feedbackThreads = {replyTo};
