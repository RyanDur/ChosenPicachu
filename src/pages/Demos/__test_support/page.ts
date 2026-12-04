import userEvent from '@testing-library/user-event';
import {is, maybe, not} from '@ryandur/sand';
import {isInaccessible, screen, within} from '@testing-library/react';
import {DemoTopics} from '@pages/Demos/demo-topics';
import {demoTab} from '@pages/Demos/demo-tab';

const untilTheTabMounts = {timeout: 5000};

const tabAddresses = Object.values(DemoTopics).map(demoTab.address);

const hrefOf = (link: HTMLElement): string => maybe(link.getAttribute('href')).orElse('');

const addressOf = (link: HTMLElement): URL => new URL(hrefOf(link), 'https://site');

const toTabs = (links: HTMLElement[]): string[][] => links
  .map(link => [link.textContent, hrefOf(link)])
  .filter(([, address]) => tabAddresses.includes(address));

const openingIfAny = (): HTMLElement | undefined => {
  const tabs = screen.getByRole('navigation', {name: 'demos'});
  return within(screen.getByRole('main')).queryAllByRole('paragraph')
    .find(paragraph => tabs.compareDocumentPosition(paragraph) === Node.DOCUMENT_POSITION_PRECEDING);
};

const linksInTheWordsOf = (holder: HTMLElement): HTMLElement[] => {
  const wayfinding = within(holder).queryAllByRole('navigation').flatMap(nav => within(nav).queryAllByRole('link'));
  return within(holder).queryAllByRole('link').filter(link => not(wayfinding.includes(link)));
};

const linksToTabsIn = (holder: HTMLElement): string[][] => toTabs(linksInTheWordsOf(holder));

const pageAndPlaceOf = (link: HTMLElement): string => {
  const {pathname, hash} = addressOf(link);
  return `${pathname}${hash}`;
};

const toPage = (links: HTMLElement[], address: string): string[][] => links
  .map(link => [link.textContent, pageAndPlaceOf(link)])
  .filter(([, href]) => href === address);

const linksToPageIn = (holder: HTMLElement, address: string): string[][] =>
  toPage(within(holder).getAllByRole('link'), address);

const linksOffTheRail = (): HTMLElement[] => {
  const rail = screen.getByRole('region', {name: 'pages and feedback'});
  return screen.getAllByRole('link').filter(link => not(rail.contains(link)));
};

export const assumedLinksIn = (holder: HTMLElement): (string | null)[][] =>
  within(within(holder).getByText(/^This tab assumes/)).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')]);

const smallerStories = (): HTMLElement => screen.getByRole('list', {name: 'the smaller stories'});

const stationOf = (link: HTMLElement): string => addressOf(link).hash.replace(/^#/, '');

const smallerStoryStations = (): string[] => within(smallerStories()).getAllByRole('link').map(stationOf);

const missing = (stations: string[]): string[] => stations.filter(station => not(document.getElementById(station)));

export const demoPage = {
  assumedPlaces: (): string[] =>
    within(screen.getByText(/^This tab assumes/)).getAllByRole('link').map(link => link.textContent ?? ''),
  part: (name: string): HTMLElement => screen.getByRole('region', {name}),
  findExhibit: (name: string): Promise<HTMLElement> => screen.findByRole('region', {name}, untilTheTabMounts),
  kindHeardIn: (exhibit: HTMLElement, kind: string): boolean => not(isInaccessible(within(exhibit).getByText(kind))),
  title: (name: string): HTMLElement => screen.getByRole('heading', {name}),
  findTitle: (name: string): Promise<HTMLElement> => screen.findByRole('heading', {name}, untilTheTabMounts),
  partTitle: (name: string): HTMLElement => screen.getByRole('heading', {name, level: 2}),
  linkIn: (holder: HTMLElement, name: string): HTMLElement => within(holder).getByRole('link', {name}),
  linksNamedIn: (holder: HTMLElement, name: string): HTMLElement[] => within(holder).queryAllByRole('link', {name}),
  followFirst: async (name: string): Promise<void> => userEvent.click(within(screen.getByRole('main')).getAllByRole('link', {name})[0]),
  says: (told: string | RegExp): HTMLElement => screen.getByText(told),
  findSays: (told: string | RegExp): Promise<HTMLElement> => screen.findByText(told, {}, untilTheTabMounts),
  alertSaying: async (told: string): Promise<HTMLElement> => within(await screen.findByRole('alert')).findByText(told),
  signpost: (name: string): HTMLElement => screen.getByRole('link', {name}),
  signpostAddresses: (name: string): string[] => screen.getAllByRole('link', {name}).map(hrefOf),
  row: (name: string | RegExp): HTMLElement => screen.getByRole('rowheader', {name}),
  entriesLinking: (name: RegExp): HTMLElement[] => screen.getAllByRole('listitem')
    .filter(entry => is(within(entry).queryByRole('link', {name}))),
  wholePage: (): HTMLElement => screen.getByRole('main'),
  openingAboveTheTabs: (): HTMLElement => maybe(openingIfAny()).either(opening => opening, () => {
    throw new Error('No paragraph stands above the demos tabs');
  }),
  linksToTabsIn,
  linksToPageIn,
  linksToPage: (address: string): string[][] => toPage(linksOffTheRail(), address),
  linksToTabs: (): string[][] => toTabs(linksOffTheRail()),
  urlSearch: (): HTMLElement => screen.getByRole('status', {name: 'url search'}),
  smallerStoryLinks: (): (string | null)[] => within(smallerStories()).getAllByRole('link').map(link => link.getAttribute('href')),
  smallerStoryLinksLandingNowhere: (): string[] => missing(smallerStoryStations())
};
