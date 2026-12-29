import {setupServer} from 'msw/node';
import {delay, http, HttpResponse, ws} from 'msw';
import {maybe} from '@ryandur/sand';
import {onTestFinished} from 'vitest';
import {environment} from '@transport';

export const FEED = 'wss://feed.test';
export const HISTORY = 'https://history.test';

export const feedLink = ws.link(`${FEED}/*`);

export const server = setupServer(
  feedLink.addEventListener('connection', () => undefined),
  http.all(`${HISTORY}/*`, () => HttpResponse.json([])),
  http.get(`${environment.aicDomain}/search`, () => HttpResponse.error()),
  http.get(environment.harvardDomain, () => HttpResponse.error()),
  http.get(`${environment.vamDomain}/objects/search`, () => HttpResponse.error()),
  http.get(`${environment.clevelandDomain}/`, () => HttpResponse.error()),
  http.get(`${environment.lichessDomain}/api/account`, () => HttpResponse.error()),
  http.get(`${environment.lichessDomain}/api/account/playing`, () => HttpResponse.error()),
  // a player with no challenge waiting hears nothing on this stream
  http.get(`${environment.lichessDomain}/api/stream/event`, () => new HttpResponse(new ReadableStream<Uint8Array>())),
  http.all(environment.usersDomain, () => HttpResponse.error()),
  http.all(`${environment.usersDomain}/*`, () => HttpResponse.error()),
  http.get(`${environment.aicPictures}/:image/info.json`, () => HttpResponse.json({})),
  http.get(`${environment.vamPictures}/:image/info.json`, () => HttpResponse.json({}))
);

export const anyRequestRespondsWith = (body: string, status = 200) =>
  server.use(http.all('*', () => new HttpResponse(body, {status})));

export const anyRequestFailsToConnect = () =>
  server.use(http.all('*', () => HttpResponse.error()));

const tradeHistory = `${HISTORY}/products/${environment.tradeProduct}/trades`;

export const tradeHistoryAnswers = (rows: readonly unknown[]) =>
  server.use(http.get(tradeHistory, () => HttpResponse.json(rows)));

export const tradeHistoryKeepsQuiet = () =>
  server.use(http.get(tradeHistory, async () => {
    await delay('infinite');
    return HttpResponse.json([]);
  }));

export const tradeHistoryRefuses = (status = 500) =>
  server.use(http.get(tradeHistory, () => HttpResponse.json([], {status})));

export const tradeHistoryUnreachable = () =>
  server.use(http.get(tradeHistory, () => HttpResponse.error()));

type Picked = (request: URL) => string | null;

const notedOn = (moment: 'request:start' | 'response:mocked') => (picked: Picked): readonly string[] => {
  const notes: string[] = [];
  const note = ({request}: {request: Request}): void => {
    maybe(picked(new URL(request.url))).map(pick => notes.push(pick));
  };
  server.events.on(moment, note);
  onTestFinished(() => {
    server.events.removeListener(moment, note);
  });
  return notes;
};

export const requestsAsked = notedOn('request:start');
export const requestsAnswered = notedOn('response:mocked');
