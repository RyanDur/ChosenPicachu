import {setupServer} from 'msw/node';
import {http, HttpResponse} from 'msw';
import {environment} from '@transport';
import {feedLink} from './feedLink';
import {standInAddresses} from './standInAddresses';

export const server = setupServer(
  feedLink.addEventListener('connection', () => undefined),
  http.all(`${standInAddresses.history}/*`, () => HttpResponse.json([])),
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
