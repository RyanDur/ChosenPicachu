import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {demosNav} from '../../__test_support/demosNav';

const currentLinks = async (current: 'page' | true): Promise<HTMLElement[]> => {
  const bar = await demosNav.bar();
  return within(await demosNav.navigation()).getAllByRole('link', {current})
    .filter(link => not(bar.contains(link)));
};

export const tabPager = {
  previous: async (): Promise<HTMLElement | null> => within(await demosNav.navigation()).queryByRole('link', {name: /^Previous tab/}),
  next: async (): Promise<HTMLElement | null> => within(await demosNav.navigation()).queryByRole('link', {name: /^Next tab/}),
  goPreviousByKeyboard: async (): Promise<void> => {
    within(await demosNav.navigation()).getByRole('link', {name: /^Previous tab/}).focus();
    await userEvent.keyboard('{Enter}');
  },
  goNextByKeyboard: async (): Promise<void> => {
    within(await demosNav.navigation()).getByRole('link', {name: /^Next tab/}).focus();
    await userEvent.keyboard('{Enter}');
  },
  currentTab: async (): Promise<HTMLElement> => {
    const [currentTab] = await currentLinks('page');
    return currentTab;
  },
  currentTabButNotThePage: async (): Promise<HTMLElement> => {
    const [currentTab] = await currentLinks(true);
    return currentTab;
  },
  current: async (): Promise<string[]> => (await currentLinks('page')).map(({textContent}) => textContent)
};
