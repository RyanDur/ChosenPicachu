import {not} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';
import {onTestFinished} from 'vitest';
import userEvent from '@testing-library/user-event';
import {siteNav} from '../../frame/Rail/SideNav';

const room = (): HTMLElement => screen.getByRole('main');

// jsdom hides a closed popover and names it nothing
export const hiddenElementOptions = {hidden: true};
export const namedSite = {...hiddenElementOptions, name: (_: string, element: Element) => computeAccessibleName(element, hiddenElementOptions) === 'site'};
const findSiteNav = (): Promise<HTMLElement> => screen.findByRole('navigation', namedSite);

export const site = {
  room,
  // a wide window's style sheet shows the rail, and no style sheet of ours reaches a spec
  inAWideWindow: (): void => {
    const sheet = document.createElement('style');
    sheet.textContent = `#${siteNav.id} { display: flex; }`;
    document.head.append(sheet);
    onTestFinished(() => sheet.remove());
  },
  roomSays: (words: string): Promise<HTMLElement> => within(room()).findByText(words),
  roomLinks: (): HTMLElement[] => within(room()).queryAllByRole('link'),
  pageTitle: (): HTMLElement => screen.getByRole('heading', {level: 1}),
  pageTitled: (): Promise<HTMLElement> => screen.findByRole('heading', {level: 1}),
  titled: (name: string): Promise<HTMLElement> => screen.findByRole('heading', {level: 1, name}),
  nav: findSiteNav,
  main: (): HTMLElement => screen.getByRole('main'),
  asideIfAny: (): HTMLElement | null => screen.queryByRole('complementary'),
  errorsReported: (): HTMLElement => screen.getByRole('list', {name: 'errors reported'}),
  railNames: async (): Promise<string[]> =>
    within(await findSiteNav()).getAllByRole('link', hiddenElementOptions).map(link => link.textContent),
  currentPages: async (): Promise<string[]> =>
    within(await findSiteNav()).findAllByRole('link', {current: 'page', ...hiddenElementOptions})
      .then(links => links.map(link => link.textContent)),
  arrivedAt: async (name: string): Promise<HTMLElement> =>
    within(await findSiteNav()).findByRole('link', {name, current: 'page', ...hiddenElementOptions}),
  railHoldsNav: async (): Promise<HTMLElement> => within(await screen.findByRole('region', {name: 'pages and feedback'})).getByRole('navigation', namedSite),
  railHoldsFeedback: async (): Promise<HTMLElement> => within(await screen.findByRole('region', {name: 'pages and feedback'})).getByRole('button', {name: 'Feedback'}),
  unmarkedRail: async (): Promise<boolean> =>
    not(within(await findSiteNav()).queryAllByRole('link', {current: 'page', ...hiddenElementOptions}).length),
  railLink: (name: string): HTMLElement =>
    within(screen.getByRole('navigation', namedSite)).getByRole('link', {name, ...hiddenElementOptions}),
  followRail: async (name: string): Promise<void> => userEvent.click(within(await findSiteNav()).getByRole('link', {name, ...hiddenElementOptions})),
  rail: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'pages and feedback'}),
  closedRoomIfAny: (): HTMLElement | null => screen.queryByText('This room is closed.'),
  frontDoor: (): HTMLElement => screen.getByRole('link', {name: 'Back to the front door'}),
  announced: (words: string): HTMLElement => within(screen.getByRole('alert')).getByText(words),
  announcedIfAny: (words: string): HTMLElement | null =>
    screen.queryAllByRole('alert').flatMap(alert => within(alert).queryAllByText(words))[0] ?? null
};
