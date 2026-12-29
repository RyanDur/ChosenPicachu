import {http, HttpResponse} from 'msw';
import {environment} from '@transport';
import type {FreshBrowser} from '@__test_support/freshBrowser';
import {server} from '@__test_support/server';

const keptByAnotherTab = (
  {browser}: {readonly browser: FreshBrowser}, name: string, token: string, permissions?: readonly string[]
): void => browser.tab().localStorage.setItem(
  'lichess-sign-in', JSON.stringify({token, name, permissions, ends: Date.now() + 3600000})
);

const taken = (): string[] => {
  const tokens: string[] = [];
  server.use(http.delete(`${environment.lichessDomain}/api/token`, ({request}) => {
    tokens.push(String(request.headers.get('authorization')));
    return new HttpResponse(null, {status: 204});
  }));
  return tokens;
};

export const playersAccess = {keptByAnotherTab, taken};
