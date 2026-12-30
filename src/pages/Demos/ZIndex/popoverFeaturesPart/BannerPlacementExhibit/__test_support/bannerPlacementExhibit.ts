import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {exhibitSamples, labeledLines} from '@pages/Demos/__test_support';

type Side = 'top' | 'right' | 'bottom' | 'left';

type Place = 'at the top left corner' | 'at the top edge' | 'at the top right corner' | 'at the left edge' | 'in the middle'
  | 'at the right edge' | 'at the bottom left corner' | 'at the bottom edge' | 'at the bottom right corner';

type Direction = 'below' | 'above' | 'to the left' | 'to the right';

type Timing = 'before the slide' | 'with the slide';

type ResultLabel = 'More than one:' | 'Its room:' | 'Where it lands:' | 'Where it comes from:' | 'For a reader who asks for less motion:' | 'Tab order:' | 'Compared with:' | 'For a screen reader:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The banner, at the window’s edge'});

const comesFrom = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('group', {name: 'It comes from the'});

const placeGroup = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('group', {name: 'It lands'});

const directionGroup = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('group', {name: 'A new banner goes'});

const timingGroup = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('group', {name: 'Its room opens'});

const timing = async (named: Timing): Promise<HTMLElement> =>
  within(await timingGroup()).getByRole('button', {name: named});

const direction = async (named: Direction): Promise<HTMLElement> =>
  within(await directionGroup()).getByRole('button', {name: named});

const place = async (named: Place): Promise<HTMLElement> => within(await placeGroup()).getByRole('button', {name: named});

const side = async (named: Side): Promise<HTMLElement> => within(await comesFrom()).getByRole('button', {name: named});

const save = async (): Promise<HTMLElement> => within(await exhibitRegion()).getByRole('button', {name: 'Save'});

const dismissalOf = async (news: string): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('button', {name: `dismiss ${news}`});

const pressesInTheWindow = async (name: string): Promise<void> =>
  userEvent.click(within(await exhibitRegion()).getByRole('button', {name}));

export const bannerPlacementExhibit = {
  find: exhibitRegion,
  place,
  saves: (): Promise<void> => pressesInTheWindow('Save'),
  dismissesThe: (news: string): Promise<void> => pressesInTheWindow(`dismiss ${news}`),
  save,
  dismissalOf,
  dismissesByKeyboardThe: async (news: string): Promise<void> => {
    (await dismissalOf(news)).focus();
    await userEvent.keyboard('{Enter}');
  },
  tabsOnFromSave: async (): Promise<void> => {
    (await save()).focus();
    await userEvent.tab();
  },
  bannersUp: async (): Promise<string[]> => within(await exhibitRegion())
    .queryAllByRole('button', {name: /^dismiss /}).map(dismissal => computeAccessibleName(dismissal).replace('dismiss ', '')),
  places: async (): Promise<string[]> => within(await placeGroup()).getAllByRole('button')
    .map(cell => cell.getAttribute('aria-label') ?? ''),
  pressedPlaces: async (): Promise<string[]> => within(await placeGroup()).queryAllByRole('button', {pressed: true})
    .map(cell => cell.getAttribute('aria-label') ?? ''),
  landsAt: async (named: Place): Promise<void> => userEvent.click(await place(named)),
  landsByKeyboardAt: async (named: Place): Promise<void> => {
    (await place(named)).focus();
    await userEvent.keyboard('{Enter}');
  },
  landingName: async (): Promise<string> => within(await placeGroup()).getByRole('status').textContent ?? '',
  side,
  comesFromThe: async (named: Side): Promise<void> => userEvent.click(await side(named)),
  pressedSides: async (): Promise<string[]> => within(await comesFrom()).queryAllByRole('button', {pressed: true})
    .map(({textContent}) => textContent ?? ''),
  directions: async (): Promise<string[]> => within(await directionGroup()).getAllByRole('button')
    .map(({textContent}) => textContent ?? ''),
  pressedDirections: async (): Promise<string[]> => within(await directionGroup())
    .queryAllByRole('button', {pressed: true}).map(({textContent}) => textContent ?? ''),
  newBannerGoes: async (named: Direction): Promise<void> => userEvent.click(await direction(named)),
  timings: async (): Promise<string[]> => within(await timingGroup()).getAllByRole('button')
    .map(({textContent}) => textContent ?? ''),
  pressedTimings: async (): Promise<string[]> => within(await timingGroup())
    .queryAllByRole('button', {pressed: true}).map(({textContent}) => textContent ?? ''),
  itsRoomOpens: async (named: Timing): Promise<void> => userEvent.click(await timing(named)),
  verdict: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the banner did'}),
  paragraphs: async (): Promise<string[]> => within(await exhibitRegion()).getAllByRole('paragraph')
    .map(({textContent}) => (textContent ?? '').replace(/\s+/g, ' ').trim()),
  resultLine: async (label: ResultLabel): Promise<HTMLElement> => labeledLines.onceShown(await exhibitRegion(), label),
  missingResultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
    labeledLines.ifShown(await exhibitRegion(), label),
  marksInTheCss: async (): Promise<HTMLElement[]> =>
    exhibitSamples.marksIn(exhibitSamples.css(await exhibitRegion()).slice(0, 1))
};
