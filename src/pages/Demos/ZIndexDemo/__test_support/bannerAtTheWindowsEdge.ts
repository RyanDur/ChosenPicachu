import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

type Side = 'top' | 'right' | 'bottom' | 'left';

type ResultLabel = 'Where it comes from:' | 'For a reader who asks for less motion:' | 'Tab order:' | 'Compared with:';

const exhibitRegion = (): Promise<HTMLElement> =>
  screen.findByRole('region', {name: 'The banner, at the window’s edge'});

const comesFrom = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('group', {name: 'It comes from the'});

const side = async (named: Side): Promise<HTMLElement> => within(await comesFrom()).getByRole('button', {name: named});

export const bannerAtTheWindowsEdge = {
  side,
  comesFromThe: async (named: Side): Promise<void> => userEvent.click(await side(named)),
  pressedSides: async (): Promise<string[]> => within(await comesFrom()).queryAllByRole('button', {pressed: true})
    .map(({textContent}) => textContent ?? ''),
  cssLines: async (): Promise<string[]> => exhibitReads.cssLines(await exhibitRegion()),
  htmlLines: async (): Promise<string[]> => exhibitReads.htmlLines(await exhibitRegion()),
  markedHtml: async (): Promise<string[]> => {
    const [html] = exhibitReads.htmlSamples(await exhibitRegion());
    return exhibitReads.markedLines(html);
  },
  markedRules: async (): Promise<string[]> => {
    const [css] = exhibitReads.cssSamples(await exhibitRegion());
    return exhibitReads.markedLines(css);
  },
  whatTheBannerDid: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'what the banner did'}),
  paragraphs: async (): Promise<string[]> => within(await exhibitRegion()).getAllByRole('paragraph')
    .map(({textContent}) => (textContent ?? '').replace(/\s+/g, ' ').trim()),
  resultLine: async (label: ResultLabel): Promise<HTMLElement> =>
    within(await exhibitRegion()).findByRole('status', {name: label}),
  missingResultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
    within(await exhibitRegion()).queryByRole('status', {name: label})
};
