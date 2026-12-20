import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const findExpand = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Expand', expanded: false});

const sizeLine = /^Eight parts$/;

export const zIndexTab = {
  opening: (): Promise<HTMLElement> => screen.findByText(/^A z-index moves a box/),
  leadIn: (): Promise<HTMLElement> => screen.findByText(/^We are going to build this site’s banner/),
  afterThePile: (): Promise<HTMLElement> => screen.findByText(/^The pile is one stacking context\./),
  byTheEnd: (): Promise<HTMLElement> => screen.findByText(/^By the end you can say/),
  pile: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The pile'}),
  pileVerdict: async (): Promise<HTMLElement> =>
    within(await screen.findByRole('region', {name: 'The pile'})).findByRole('status'),
  findStep: async (name: string): Promise<HTMLElement> =>
    within(await screen.findByRole('group', {name: 'Step'})).getByRole('radio', {name}),
  size: (): Promise<HTMLElement> => screen.findByText(sizeLine),
  findFeatureStories: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Let’s build this feature'}),
  fragmentOf: (heading: string): string => `#${screen.getByRole('heading', {name: heading}).id}`,
  findBannerExhibit: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The banner, at the window’s edge'}),
  choose: async (controls: HTMLElement, dial: string, option: string): Promise<void> =>
    userEvent.click(within(within(controls).getByRole('group', {name: dial})).getByRole('radio', {name: option})),
  place: (): Promise<HTMLElement> => screen.findByText(/part \d+ of \d+/),
  expandCards: async (): Promise<void> => userEvent.click(await findExpand()),
  collapseCards: async (): Promise<void> =>
    userEvent.click(await screen.findByRole('button', {name: 'Collapse', expanded: true})),
  findCollapse: (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Collapse', expanded: true}),
  findExpand,
  collapseOnOffer: (): HTMLElement => screen.getByRole('button', {name: 'Collapse', expanded: true}),
  expandOnOffer: (): HTMLElement | null => screen.queryByRole('button', {name: 'Expand'})
};
