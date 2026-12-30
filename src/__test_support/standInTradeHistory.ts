import {delay, http, HttpResponse} from 'msw';
import {environment} from '@transport';
import {server} from './server';
import {standInAddresses} from './standInAddresses';

const trades = `${standInAddresses.history}/products/${environment.tradeProduct}/trades`;

export const standInTradeHistory = {
  answers: (rows: readonly unknown[]): void =>
    server.use(http.get(trades, () => HttpResponse.json(rows))),
  keepsQuiet: (): void =>
    server.use(http.get(trades, async () => {
      await delay('infinite');
      return HttpResponse.json([]);
    })),
  refuses: (status = 500): void =>
    server.use(http.get(trades, () => HttpResponse.json([], {status}))),
  isUnreachable: (): void =>
    server.use(http.get(trades, () => HttpResponse.error()))
};
