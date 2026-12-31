import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {steppedLichess} from '../../__test_support/steppedLichess';

const origin = 'https://lichess.test';

const asked = (leaving = new AbortController(), request = steppedLichess().request) =>
  ({...request, token: 'lio_madeUp', leaving: leaving.signal});

const refusesAt = (address: string, status: number): void =>
  server.use(http.get(address, () => new HttpResponse(null, {status})));

export const stubbedLichess = {origin, asked, refusesAt};
