import {createElement} from 'react';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {delay, http, HttpResponse} from 'msw';
import {maybe, not} from '@ryandur/sand';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {environment} from '@transport';
import {refusingStorage} from '@__test_support/refusingStorage';
import {server} from '@__test_support/server';
import {TestApp} from '@__test_support/TestApp';
import {Room} from '../../../route';

type Browser = Partial<Pick<Page, 'localStorage' | 'sessionStorage' | 'crypto'>>;

// a browser gives a page served over plain http no `subtle`
const notSecure: Browser = {crypto: {getRandomValues: bytes => window.crypto.getRandomValues(bytes)}};

const keepsOnlyForTheTab: Browser = {
  sessionStorage: window.sessionStorage,
  get localStorage() { return refusingStorage.refuse(); }
};

const forgetsNothing: Browser = {
  localStorage: {
    get length(): number {
      return window.localStorage.length;
    },
    key: at => window.localStorage.key(at),
    getItem: key => window.localStorage.getItem(key),
    setItem: (key, text) => window.localStorage.setItem(key, text),
    removeItem: refusingStorage.refuse
  }
};

const gamesAt = (at: string, browser: Browser = {}) => {
  const leftFor: string[] = [];
  const page: Page = Object.defineProperties({
    addEventListener: window.addEventListener.bind(window),
    dispatchEvent: () => true,
    removeEventListener: window.removeEventListener.bind(window),
    origin: 'https://site.test',
    document: window.document,
    location: {search: '', assign: (address: string | URL) => void leftFor.push(String(address))},
    localStorage: window.localStorage,
    sessionStorage: window.sessionStorage,
    crypto: window.crypto
  }, Object.getOwnPropertyDescriptors(browser));
  const {unmount} = render(createElement(TestApp, {at},
    createElement(ThePage.Provider, {value: page}, createElement(Room))));
  return {leftFor, closes: unmount};
};

const player = (name: string): Promise<HTMLElement> => screen.findByRole('button', {name: `Account, ${name}`});

const answers = (name = 'Ryan_D'): void => server.use(
  http.post(`${environment.lichessDomain}/api/token`, () =>
    HttpResponse.json({token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: 3600})),
  http.get(`${environment.lichessDomain}/api/account`, () => HttpResponse.json({username: name}))
);

const answersWith = (status: number): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => new HttpResponse(null, {status})));

const keepsThePlayerWaiting = (): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, async () => {
    await delay('infinite');
    return new HttpResponse(null);
  }));

const holdsItsAnswer = () => {
  const heard: ((allowed: boolean) => void)[] = [];
  const allowed = new Promise<boolean>(resolve => heard.push(resolve));
  answers();
  server.use(http.post(`${environment.lichessDomain}/api/token`, async () => await allowed
    ? HttpResponse.json({token_type: 'Bearer', access_token: 'lio_madeUp', expires_in: 3600})
    : new HttpResponse(null, {status: 400})));
  return {lets: {
    answer: (): void => heard.forEach(hear => hear(true)),
    refuse: (): void => heard.forEach(hear => hear(false))
  }};
};

const keepsTheNameBack = (): void => {
  answers();
  server.use(http.get(`${environment.lichessDomain}/api/account`, async () => {
    await delay('infinite');
    return new HttpResponse(null);
  }));
};

const isOutOfReach = (): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Sign in'});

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

const whatLichessWillAsk = (): HTMLElement | null =>
  within(dialog()).queryByText('Lichess will ask whether this site may play games for you.');

const goesOn = async (): Promise<void> =>
  userEvent.click(within(dialog()).getByRole('button', {name: 'Continue with Lichess'}));

const leaves = async (at: string, keep = false): Promise<URL> => {
  const {leftFor, closes} = gamesAt(at);
  await opens();
  if (keep) await asksToBeKept();
  await goesOn();
  await waitFor(() => expect(leftFor).toHaveLength(1));
  closes();
  return new URL(leftFor[0]);
};

const answeredAddress = (from: URL, answer: Record<string, string>): string => {
  const state = maybe(from.searchParams.get('state')).orElse('');
  return `${Paths.games}?${new URLSearchParams({state, ...answer}).toString()}`;
};

const comesBack = (from: URL, answer: Record<string, string>, browser?: Browser) =>
  gamesAt(answeredAddress(from, answer), browser);

const comesBackToTheSite = (from: URL, answer: Record<string, string>): void => {
  render(createElement(TestApp, {at: answeredAddress(from, answer)}));
};

// jsdom opens no popover, so the site's menu stays hidden here
const goesTo = async (page: 'Home' | 'Games'): Promise<void> =>
  userEvent.click(within(screen.getByLabelText('site')).getByRole('link', {name: page, hidden: true}));

const signsIn = async (keep = false) => {
  answers();
  const visit = comesBack(await leaves(Paths.games, keep), {code: 'given'});
  await player('Ryan_D');
  return visit;
};

const accessTaken = (): string[] => {
  const taken: string[] = [];
  server.use(http.delete(`${environment.lichessDomain}/api/token`, ({request}) => {
    taken.push(String(request.headers.get('authorization')));
    return new HttpResponse(null, {status: 204});
  }));
  return taken;
};

const keepsTheAccess = (): void =>
  server.use(http.delete(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const leavesTheAccessUnanswered = (): void =>
  server.use(http.delete(`${environment.lichessDomain}/api/token`, async () => {
    await delay('infinite');
    return new HttpResponse(null);
  }));

const keptByAnotherTab = (name: string, token: string): void => window.localStorage.setItem('lichess-sign-in',
  JSON.stringify({token, name, ends: Date.now() + 3600000}));

const opensTheAccount = async (name = 'Ryan_D'): Promise<void> =>
  userEvent.click(await player(name));

// jsdom opens no popover from its popovertarget button, so the menu stays hidden here; the journeys press it open
const chooses = async (words: string): Promise<void> =>
  userEvent.click(screen.getByRole('button', {name: words, hidden: true}));

export const signIn = {
  gamesAt, keepsNothing: refusingStorage.browser, keepsOnlyForTheTab, forgetsNothing, notSecure,
  answers, answersWith, keepsThePlayerWaiting, keepsTheNameBack,
  isOutOfReach, opener, opens, dialog, keptBox, goesOn, leaves, comesBack, comesBackToTheSite, goesTo, holdsItsAnswer,
  asksToBeKept, asksNotToBeKept, cancels, whatLichessWillAsk,
  signsIn, accessTaken, keepsTheAccess, leavesTheAccessUnanswered, keptByAnotherTab,
  opensTheAccount,
  signsOut: (): Promise<void> => chooses('Sign out'),
  signsOutOfBoth: (): Promise<void> => chooses('Sign out, then go to Lichess'),
  howLong: (): string | null => screen.getByText(/^Signed in with Lichess as/).textContent,
  closesTheTab: (): void => window.sessionStorage.clear(),
  player,
  saysIfAny: (words: string): HTMLElement | null => screen.queryByText(words),
  says: (words: string): Promise<HTMLElement> => screen.findByText(words),
  saysInTheDialog: (words: string): Promise<HTMLElement> => within(dialog()).findByText(words),
  address: (): string => ['url path', 'url search', 'url fragment']
    .map(part => screen.getByLabelText(part).textContent).join('')
};
