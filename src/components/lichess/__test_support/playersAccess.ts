import {millisecondsInHour} from 'date-fns/constants';
import {http, HttpResponse} from 'msw';
import {environment} from '@transport';
import type {FreshBrowser, Tab} from '@__test_support/freshBrowser';
import {heldClock} from '@__test_support/heldClock';
import {server} from '@__test_support/server';

const keptByAnotherTab = (
  {browser}: {readonly browser: FreshBrowser}, name: string, token: string, permissions?: readonly string[]
): void => browser.tab().localStorage.setItem(
  'lichess-sign-in', JSON.stringify({token, name, permissions, ends: Date.now() + millisecondsInHour})
);

const keptForOneTab = (tab: Tab, token: string): void => tab.sessionStorage.setItem(
  'lichess-sign-in', JSON.stringify({token, name: 'Ryan_D', ends: Date.now() + millisecondsInHour})
);

// a tab hears of a write a moment after it, so a page opened after this one does not
const ranOutSinceLastVisit = async ({browser}: {readonly browser: FreshBrowser}): Promise<void> => {
  browser.tab().localStorage.setItem('lichess-sign-in', JSON.stringify({
    token: 'lio_older', name: 'Ryan_D', permissions: ['board:play', 'follow:read', 'follow:write'], ends: Date.now() - 1
  }));
  await Promise.resolve();
};

const runsOut = (): void => heldClock.passesBeforeAnyTimer(millisecondsInHour);

const taken = (): string[] => {
  const tokens: string[] = [];
  server.use(http.delete(`${environment.lichessDomain}/api/token`, ({request}) => {
    tokens.push(String(request.headers.get('authorization')));
    return new HttpResponse(null, {status: 204});
  }));
  return tokens;
};

export const playersAccess = {keptByAnotherTab, keptForOneTab, ranOutSinceLastVisit, runsOut, taken};
