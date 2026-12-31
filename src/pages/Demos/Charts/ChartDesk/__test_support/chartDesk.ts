import {is, not} from '@ryandur/sand';
import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Feed, standInFeed} from '@components/market/__test_support';

const addMenu = (): HTMLElement | null => screen.queryByLabelText('charts to add');

const openedMenu = async (name: string, toggle: string | RegExp): Promise<HTMLElement> => {
  if (not(screen.queryByRole('list', {name}))) await userEvent.click(screen.getByRole('button', {name: toggle}));
  return screen.getByRole('list', {name});
};

const openedAddMenu = (): Promise<HTMLElement> => openedMenu('charts to add', 'Add a chart');

const add = async (name: string): Promise<void> =>
  userEvent.click(within(await openedAddMenu()).getByRole('button', {name}));

const openedPeriods = (chart: string): Promise<HTMLElement> =>
  openedMenu(`${chart} period by`, new RegExp(`^${chart} period `));

const doorwayName = (chart: string): string => `Draw the ${chart.toLowerCase()} in part 1`;

const doorway = (chart: string): HTMLElement => screen.getByRole('link', {name: doorwayName(chart)});

const place = (chart: string): HTMLElement => {
  const seat = screen.getAllByRole('listitem')
    .find(item => is(within(item).queryByRole('link', {name: doorwayName(chart)})));
  if (seat) {
    return seat;
  }
  throw new Error(`the ${chart} doorway sits in no seat`);
};

const grip = (chart: string): HTMLElement => within(place(chart)).getByRole('button', {name: 'move chart', hidden: true});

type Finger = {
  readonly press: () => Promise<void>;
  readonly lift: () => Promise<void>;
};

const fingerOn = (chart: string): Finger => {
  const finger = userEvent.setup();
  const held = grip(chart);
  return {
    press: async (): Promise<void> => finger.pointer({keys: '[TouchA>]', target: held}),
    lift: async (): Promise<void> => finger.pointer({keys: '[/TouchA]', target: held})
  };
};

const captionOf = (chart: string): string =>
  within(screen.getByRole('region', {name: chart})).getByText(/candles ·/).textContent;

const named = (name: string): HTMLElement => screen.getByRole('region', {name});

const findNamed = (name: string): Promise<HTMLElement> => screen.findByRole('region', {name});

const saidOn = (name: string, told: string): HTMLElement => within(named(name)).getByText(told);

const findSaidOn = async (name: string, told: string): Promise<HTMLElement> =>
  within(await findNamed(name)).findByText(told);

const priceCard = (): HTMLElement => named('Price line');

const alert = (): HTMLElement => screen.getByRole('alert');

const explainer = (name: string): HTMLElement => {
  const [fold] = within(named(name)).getAllByRole('group').filter(group => is(within(group).queryByText('what am I looking at?')));
  return fold;
};

const keys = async (chart: string, key: string): Promise<void> => {
  doorway(chart).focus();
  await userEvent.keyboard(`{${key}}`);
};

const sizeLine = /^Five parts$/;

const feedStatus = (): HTMLElement => screen.getByRole('status', {name: 'feed'});

export const chartDesk = {
  addMenu,
  add,
  offered: async (): Promise<(string | null)[]> =>
    within(await openedAddMenu()).getAllByRole('button').map(({textContent}) => textContent),
  doorway,
  place,
  fingerOn,
  keys,
  open: async (chart: string): Promise<void> => userEvent.click(doorway(chart)),
  removeFirst: async (): Promise<void> => userEvent.click(screen.getAllByRole('button', {name: 'remove chart'})[0]),
  removeOnOffer: (): HTMLElement | null => screen.queryByRole('button', {name: 'remove chart'}),
  gripOnOffer: (): HTMLElement | null => screen.queryByRole('button', {name: 'move chart', hidden: true}),
  choosePeriod: async (chart: string, period: string): Promise<void> =>
    userEvent.click(within(await openedPeriods(chart)).getByRole('button', {name: period})),
  findPeriodShown: (chart: string, period: string): Promise<HTMLElement> => screen.findByRole('button', {name: `${chart} period ${period}`}),
  currentPeriod: (chart: string): string =>
    within(screen.getByLabelText(`${chart} period by`)).getByRole('button', {current: true, hidden: true}).textContent,
  named,
  findNamed,
  saidOn,
  findSaidOn,
  saidOnIfAny: (name: string, told: string | RegExp): HTMLElement | null => within(named(name)).queryByText(told),
  findLoadingOn: async (name: string): Promise<HTMLElement> => within(named(name)).findByRole('progressbar'),
  loadingOn: (name: string): HTMLElement | null => within(named(name)).queryByRole('progressbar'),
  ticksOn: (name: string): string[] => within(named(name)).getAllByRole('time').map(tick => tick.textContent),
  namedIfAny: (name: string): HTMLElement | null => screen.queryByRole('region', {name}),
  allNamed: (name: string): HTMLElement[] => screen.getAllByRole('region', {name}),
  found: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A desk of charts, kept in the address'}),
  saidIn: (holder: HTMLElement, told: string): HTMLElement => within(holder).getByText(told),
  size: (): Promise<HTMLElement> => screen.findByText(sizeLine),
  doorwaysInOrder: (): (string | null)[] => within(screen.getByRole('list', {name: 'charts'}))
    .getAllByRole('link', {name: /^Draw the /}).map(({textContent}) => textContent),
  findList: (): Promise<HTMLElement> => screen.findByRole('list', {name: 'charts'}),
  findDoorways: async (): Promise<HTMLElement[]> =>
    within(await screen.findByRole('list', {name: 'charts'})).findAllByRole('link', {name: /^Draw the .+ in part 1$/}),
  leftOutShown: (): HTMLElement | null => screen.queryByText('What the page left out:'),
  findPieLegend: async (): Promise<HTMLElement> => within(await screen.findByRole('region', {name: 'Pie'})).getByRole('list'),
  pieShares: (): string[] => within(within(named('Pie')).getByRole('list')).getAllByRole('listitem').map(share => share.textContent),
  findTitle: (name: string | RegExp, level?: number): Promise<HTMLElement> => screen.findByRole('heading', {name, level}),
  titleIn: (holder: HTMLElement, name: string | RegExp, level?: number): HTMLElement => within(holder).getByRole('heading', {name, level}),
  report: (): HTMLElement => screen.getByRole('status', {name: 'The desk report, which a screen reader announces:'}),
  feedStatus,
  feedIsLive: async (feed: Feed): Promise<void> => {
    await waitFor(() => expect(feedStatus()).toHaveTextContent(/^live$/));
    await standInFeed.waitsForSubscriber(feed);
  },
  trouble: (told: string): HTMLElement => within(alert()).getByText(told),
  findTrouble: async (told: string): Promise<HTMLElement> => within(await screen.findByRole('alert')).findByText(told),
  priceCard,
  onPriceCard: (told: string): HTMLElement => saidOn('Price line', told),
  findOnPriceCard: (told: string): Promise<HTMLElement> => findSaidOn('Price line', told),
  priceTicks: (): HTMLElement[] => within(priceCard()).getAllByRole('time'),
  drawnCandles: (): number => parseInt(captionOf('Candles'), 10),
  drawnPoints: (): number => parseInt(captionOf('Price line'), 10),
  explain: async (chart: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('region', {name: chart})).getByText('what am I looking at?')),
  explanationOf: (chart: string): HTMLElement => within(explainer(chart)).getByRole('paragraph')
};
