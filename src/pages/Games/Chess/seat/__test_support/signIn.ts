import {createElement} from 'react';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {delay, http, HttpResponse} from 'msw';
import {has, maybe, not} from '@ryandur/sand';
import {Paths} from '@navigation';
import type {PageTime} from '@page/pageTime';
import {environment} from '@transport';
import {freshBrowser, FreshBrowser, Tab} from '@__test_support/freshBrowser';
import {server} from '@__test_support/server';
import {blockedStorage} from '@__test_support/blockedStorage';
import {TestApp} from '@__test_support/TestApp';
import {site} from '@pages/__test_support';
import {playersAccess} from '@components/lichess/__test_support';

type Trip = {readonly address: URL; readonly browser: FreshBrowser; readonly page: Tab};

type Visit = {
  readonly browser: FreshBrowser;
  readonly page: Tab;
  readonly leftFor: () => readonly string[];
  readonly closes: () => void;
  readonly goesToBackground: () => void;
  readonly visitsAgain: (at: string) => Visit;
  readonly visitsInNewTab: (at: string) => Visit;
};

type Visitor = {readonly cameFrom?: string; readonly time?: PageTime};

type TabVariant = (page: Tab) => Tab;

const asItIs: TabVariant = page => page;

// a browser gives a page served over plain http no `subtle`
const notSecure: TabVariant = page => ({
  ...page, crypto: {getRandomValues: bytes => page.crypto.getRandomValues(bytes)}
});

const phoneVariant: TabVariant = page => {
  page.turnsInto('phone');
  return page;
};

const drawsBlack = () => {
  const draws: string[] = [];
  const drawing: TabVariant = page => ({
    ...page, crypto: {
      subtle: page.crypto.subtle,
      getRandomValues: bytes => {
        if (bytes instanceof Uint8Array && bytes.length === 1) {
          draws.push('black');
          bytes.fill(1);
          return bytes;
        }
        return page.crypto.getRandomValues(bytes);
      }
    }
  });
  return {draws, drawing};
};

const siteBrowser = (): FreshBrowser => freshBrowser({origin: 'https://site.test'});

const visits = (at: string, browser: FreshBrowser, page: Tab, {cameFrom, time}: Visitor = {}): Visit => {
  const leftBefore = page.wentTo().length;
  const shown = document.createElement('div');
  document.body.append(shown);
  const {unmount} = render(createElement(TestApp, {at, page, cameFrom, time}), {container: shown});
  return {
    browser,
    page,
    leftFor: () => page.wentTo().slice(leftBefore),
    closes: unmount,
    // each tab has a document of its own, and a spec has one for them all
    goesToBackground: () => shown.remove(),
    visitsAgain: next => visits(next, browser, page, {time}),
    visitsInNewTab: next => visits(next, browser, browser.tab(), {time})
  };
};

const gamesAt = (at: string, varied = asItIs, browser = siteBrowser(), time?: PageTime): Visit =>
  visits(at, browser, varied(browser.tab()), {time});

const gamesAfter = (cameFrom: string, at: string, browser: FreshBrowser, time?: PageTime): Visit =>
  visits(at, browser, browser.tab(), {cameFrom, time});

const player = (name: string): Promise<HTMLElement> => screen.findByRole('button', {name: `Account, ${name}`});

const accessGiven = () => HttpResponse.json({token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: 3600});

const answers = (name = 'Ryan_D'): void => server.use(
  http.post(`${environment.lichessDomain}/api/token`, accessGiven),
  http.get(`${environment.lichessDomain}/api/account`, () => HttpResponse.json({username: name}))
);

const accessAskedFor = (): Record<string, string>[] => {
  const asked: Record<string, string>[] = [];
  server.use(http.post(`${environment.lichessDomain}/api/token`, async ({request}) => {
    asked.push(Object.fromEntries(new URLSearchParams(await request.text())));
    return accessGiven();
  }));
  return asked;
};

const answersWith = (status: number): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => new HttpResponse(null, {status})));

const staysSilentAt = (method: 'get' | 'post', path: string): Promise<void> => new Promise(hearsRequest => {
  server.use(http[method](`${environment.lichessDomain}${path}`, async () => {
    hearsRequest();
    await delay('infinite');
    return new HttpResponse(null);
  }));
});

const keepsPlayerWaiting = () => ({asked: staysSilentAt('post', '/api/token')});

const holdsItsAnswer = (name = 'Ryan_D') => {
  const heard: ((answer: () => Response) => void)[] = [];
  const held = new Promise<() => Response>(resolve => heard.push(resolve));
  const lets = (answer: () => Response): void => heard.forEach(hear => hear(answer));
  answers(name);
  server.use(http.post(`${environment.lichessDomain}/api/token`, async () => (await held)()));
  return {lets: {
    answer: (): void => lets(accessGiven),
    refuse: (): void => lets(() => new Response(null, {status: 400})),
    beBusy: (): void => lets(() => new Response(null, {status: 429})),
    beOutOfReach: (): void => lets(() => Response.error())
  }};
};

const keepsNameBack = () => {
  answers();
  return {asked: staysSilentAt('get', '/api/account')};
};

const isOutOfReach = (): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Sign in'});

const openerIfAny = (): HTMLElement | null => screen.queryByRole('button', {name: 'Sign in'});

const dialog = (): HTMLElement => screen.getByRole('dialog', {name: 'Sign in'});

const opens = async (): Promise<void> => userEvent.click(await opener());

const keptBox = (): HTMLInputElement =>
  within(dialog()).getByRole<HTMLInputElement>('checkbox', {name: 'Keep me signed in on this computer'});

const asksToBeKept = async (): Promise<void> => {
  if (not(keptBox().checked)) await userEvent.click(keptBox());
};

const asksNotToBeKept = async (): Promise<void> => {
  if (keptBox().checked) await userEvent.click(keptBox());
};

const cancels = async (): Promise<void> =>
  userEvent.click(within(dialog()).getByRole('button', {name: 'Cancel'}));

const accessNote = (): HTMLElement | null =>
  within(dialog()).queryByText(
    'Lichess will ask whether this site may play games for you, read who you follow, and follow players for you.'
  );

const goesOn = async (): Promise<void> =>
  userEvent.click(within(dialog()).getByRole('button', {name: 'Continue with Lichess'}));

const leaves = async (at: string, keep = false, browser = siteBrowser(), asksToSignIn = opens): Promise<Trip> => {
  const {leftFor, closes, page} = gamesAt(at, asItIs, browser);
  await asksToSignIn();
  if (keep) await asksToBeKept();
  await goesOn();
  await waitFor(() => expect(leftFor()).toHaveLength(1));
  closes();
  return {address: new URL(leftFor()[0]), browser, page};
};

const leftBeforePublish = (from: string): Trip => {
  const browser = siteBrowser();
  const page = browser.tab();
  page.sessionStorage.setItem('lichess-round-trip', JSON.stringify({
    secret: 'kept-in-the-tab', state: 'asked-before', from, keep: true, wasSignedIn: false,
    permissions: ['board:play', 'follow:read', 'follow:write']
  }));
  return {address: new URL('https://lichess.test/oauth?state=asked-before'), browser, page};
};

const answeredAddress = (from: URL, answer: Record<string, string>): string => {
  const state = maybe(from.searchParams.get('state')).orElse('');
  return `${Paths.games}?${new URLSearchParams({state, ...answer}).toString()}`;
};

const comesBack = (
  {address, browser, page}: Trip, answer: Record<string, string>, varied = asItIs, time?: PageTime
): Visit => visits(answeredAddress(address, answer), browser, varied(page), {time});

const comesBackAfter = (cameFrom: string, {address, browser, page}: Trip, answer: Record<string, string>): Visit =>
  visits(answeredAddress(address, answer), browser, page, {cameFrom});

const goesTo = (page: 'Home' | 'Games'): Promise<void> => site.followRail(page);

const succeeds = async (keep = false, time?: PageTime) => {
  answers();
  const visit = comesBack(await leaves(Paths.games, keep), {code: 'given'}, asItIs, time);
  await player('Ryan_D');
  return visit;
};

const keepsAccess = (): void =>
  server.use(http.delete(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const leavesAccessUnanswered = (): void =>
  server.use(http.delete(`${environment.lichessDomain}/api/token`, async () => {
    await delay('infinite');
    return new HttpResponse(null);
  }));

const isKeptIn = (browser: FreshBrowser): boolean => has(browser.tab().localStorage.getItem('lichess-sign-in'));

const signsOutInAnotherTab = ({browser}: {readonly browser: FreshBrowser}): void =>
  browser.tab().localStorage.removeItem('lichess-sign-in');

const opensAccount = async (name = 'Ryan_D'): Promise<void> =>
  userEvent.click(await player(name));

const chooses = async (words: string): Promise<void> =>
  userEvent.click(screen.getByRole('button', {name: words}));

const address = (): string => ['url path', 'url search', 'url fragment']
  .map(part => screen.getByLabelText(part).textContent).join('');

const reaches = (at: string): Promise<void> => waitFor(() => expect(address()).toBe(at));

export const signIn = {
  siteBrowser, gamesAt, gamesAfter, asItIs, notSecure, phoneVariant, drawsBlack,
  keepsNothing: blockedStorage.altogether,
  keepsOnlyForTab: blockedStorage.localOnly, keepsNothingMore: blockedStorage.whenWriting,
  forgetsNothing: blockedStorage.whenRemoving,
  answers, accessAskedFor, answersWith, keepsPlayerWaiting, keepsNameBack,
  isOutOfReach, opener, openerIfAny, opens, dialog, keptBox, goesOn, leaves, leftBeforePublish,
  comesBack, comesBackAfter, goesTo, holdsItsAnswer,
  asksToBeKept, asksNotToBeKept, cancels, accessNote,
  succeeds, accessTaken: playersAccess.taken, keepsAccess, leavesAccessUnanswered,
  keptByAnotherTab: playersAccess.keptByAnotherTab,
  ranOutSinceLastVisit: playersAccess.ranOutSinceLastVisit, signsOutInAnotherTab, isKeptIn,
  opensAccount,
  signsOut: (): Promise<void> => chooses('Sign out'),
  signsOutOfBoth: (): Promise<void> => chooses('Sign out, then go to Lichess'),
  signedInLine: (): string | null => screen.getByText(/^Signed in with Lichess as/).textContent,
  player,
  saysIfAny: (words: string): HTMLElement | null => screen.queryByText(words),
  says: (words: string): Promise<HTMLElement> => screen.findByText(words),
  saysInDialog: (words: string): Promise<HTMLElement> => within(dialog()).findByText(words),
  address, reaches
};
