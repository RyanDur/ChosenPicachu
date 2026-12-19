import {createElement} from 'react';
import {render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {delay, http, HttpResponse} from 'msw';
import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {environment} from '@transport';
import {server} from '@__test_support/server';
import {TestApp} from '@__test_support/TestApp';
import {Room} from '../../../route';

type Storages = Pick<Page, 'localStorage' | 'sessionStorage'>;

const insecure = (): never => {
  throw new DOMException('The operation is insecure.', 'SecurityError');
};

const keepsNothing: Storages = {
  get localStorage() { return insecure(); },
  get sessionStorage() { return insecure(); }
};

const gamesAt = (at: string, storages: Storages = window) => {
  const leftFor: string[] = [];
  const page: Page = Object.defineProperties({
    addEventListener: window.addEventListener.bind(window),
    removeEventListener: window.removeEventListener.bind(window),
    origin: 'https://site.test',
    location: {search: '', assign: (address: string | URL) => void leftFor.push(String(address))},
    localStorage: window.localStorage,
    sessionStorage: window.sessionStorage
  }, Object.getOwnPropertyDescriptors(storages === window ? {} : storages));
  const {unmount} = render(createElement(TestApp, {at},
    createElement(ThePage.Provider, {value: page}, createElement(Room))));
  return {leftFor, closes: unmount};
};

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

const isOutOfReach = (): void =>
  server.use(http.post(`${environment.lichessDomain}/api/token`, () => HttpResponse.error()));

const opener = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Sign in'});

const dialog = (): HTMLElement => screen.getByRole('dialog', {name: 'Sign in'});

const opens = async (): Promise<void> => userEvent.click(await opener());

const asksToBeKept = async (): Promise<void> =>
  userEvent.click(within(dialog()).getByRole('checkbox', {name: 'Keep me signed in on this computer'}));

const keptBox = (): HTMLElement => within(dialog()).getByRole('checkbox');

const goesOn = async (): Promise<void> =>
  userEvent.click(within(dialog()).getByRole('button', {name: 'Continue with Lichess'}));

const leaves = async (at: string, keep = false): Promise<URL> => {
  const {leftFor, closes} = gamesAt(at);
  await opens();
  if (keep) await asksToBeKept();
  await goesOn();
  const address = await waitFor(() => new URL(leftFor[0]));
  closes();
  return address;
};

const comesBack = (from: URL, answer: Record<string, string>) => {
  const state = maybe(from.searchParams.get('state')).orElse('');
  return gamesAt(`${Paths.games}?${new URLSearchParams({state, ...answer}).toString()}`);
};

const signsIn = async (keep = false) => {
  answers();
  const visit = comesBack(await leaves(Paths.games, keep), {code: 'given'});
  await screen.findByText('Ryan_D');
  return visit;
};

export const signIn = {
  gamesAt, keepsNothing, answers, answersWith, keepsThePlayerWaiting,
  isOutOfReach, opener, opens, dialog, keptBox, goesOn, leaves, comesBack,
  signsIn,
  closesTheTab: (): void => window.sessionStorage.clear(),
  player: (name: string): Promise<HTMLElement> => screen.findByText(name),
  playerIfAny: (name: string): HTMLElement | null => screen.queryByText(name),
  says: (words: string): Promise<HTMLElement> => screen.findByText(words),
  saysInTheDialog: (words: string): Promise<HTMLElement> => within(dialog()).findByText(words),
  address: (): string => ['url path', 'url search', 'url fragment']
    .map(part => screen.getByLabelText(part).textContent).join('')
};
