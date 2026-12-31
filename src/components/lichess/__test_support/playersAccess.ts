import {http, HttpResponse} from 'msw';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import type {FreshBrowser, Tab} from '@__test_support/freshBrowser';
import {server} from '@__test_support/server';

const {millisecondsInHour} = timeLengths;

type TimedBrowser = {readonly browser: FreshBrowser; readonly now?: () => number};

const keptByAnotherTab = (
  {browser, now = Date.now}: TimedBrowser, name: string, token: string, permissions?: readonly string[]
): void => browser.tab().localStorage.setItem(
  'lichess-sign-in', JSON.stringify({token, name, permissions, ends: now() + millisecondsInHour})
);

const keptForOneTab = (tab: Tab, token: string, now: () => number): void => tab.sessionStorage.setItem(
  'lichess-sign-in', JSON.stringify({token, name: 'Ryan_D', ends: now() + millisecondsInHour})
);

// a tab hears of a write a moment after it, so a page opened after this one does not
const ranOutSinceLastVisit = async ({browser, now = Date.now}: TimedBrowser): Promise<void> => {
  browser.tab().localStorage.setItem('lichess-sign-in', JSON.stringify({
    token: 'lio_older', name: 'Ryan_D', permissions: ['board:play', 'follow:read', 'follow:write'], ends: now() - 1
  }));
  await Promise.resolve();
};

const taken = (): string[] => {
  const tokens: string[] = [];
  server.use(http.delete(`${environment.lichessDomain}/api/token`, ({request}) => {
    tokens.push(String(request.headers.get('authorization')));
    return new HttpResponse(null, {status: 204});
  }));
  return tokens;
};

export const playersAccess = {keptByAnotherTab, keptForOneTab, ranOutSinceLastVisit, taken};
