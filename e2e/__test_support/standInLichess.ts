import type {BrowserContext, Page, Request, Route} from '@playwright/test';
import {maybe} from '@ryandur/sand';

const html = (body: string) =>
  ({contentType: 'text/html', body: `<!doctype html><html lang="en"><title>Lichess</title>${body}</html>`});

const leavesTheStreamWithNothingYet = (): void => undefined;

const asksThePlayer = (request: Request): string => {
  const asked = new URL(request.url()).searchParams;
  const state = maybe(asked.get('state')).orElse('');
  const answer = new URLSearchParams({code: 'given', state}).toString().replaceAll('&', '&amp;');
  return `<h1>Allow this site to play?</h1>
    <a href="${asked.get('redirect_uri')}?${answer}">Authorize</a>`;
};

export const standInLichess = {
  answersFor: async (context: BrowserContext, username: string): Promise<void> => {
    await context.route('**/lichess/oauth?*', (route: Route) => route.fulfill(html(asksThePlayer(route.request()))));
    await context.route('**/lichess/logout', route => route.fulfill(html('<h1>Log out of Lichess?</h1>')));
    await context.route('**/lichess/api/account', route => route.fulfill({json: {id: username.toLowerCase(), username}}));
    await context.route('**/lichess/api/account/playing?*', route => route.fulfill({json: {nowPlaying: []}}));
    await context.route('**/lichess/api/games/user/*', route =>
      route.fulfill({contentType: 'application/x-ndjson', body: ''}));
    await context.route('**/lichess/api/stream/event', leavesTheStreamWithNothingYet);
    await context.route('**/lichess/api/token', route => route.fulfill(route.request().method() === 'DELETE'
      ? {status: 204}
      : {json: {token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: 31536000}}));
  },
  saysYes: (page: Page): Promise<void> => page.getByRole('link', {name: 'Authorize'}).click()
};
