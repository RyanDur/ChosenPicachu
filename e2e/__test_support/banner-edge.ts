import type {Locator, Page} from '@playwright/test';
import {drawingReads} from './drawing-reads';
import {siteFrame} from './site';
import {pillSwitch} from './pills';

type BannerStep = '1 · Written in a card' | '2 · Moved to the page' | '3 · A bigger number arrives';
type Drawn = 'the banner' | 'card two' | 'the help button';

export const bannerAtTheEdge = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'A fixed banner, in a card and on the page', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const steps = pillSwitch(page, 'Step');
  const banner = littlePage.getByRole('paragraph').filter({hasText: /^Banner · 9999/});
  const cardTwo = littlePage.getByText('Card two · 1', {exact: true});
  const dismiss = littlePage.getByRole('button', {name: 'Dismiss the banner'});
  const help = littlePage.getByRole('button', {name: 'Help · 10000'});
  const drawn: Record<Drawn, Locator> = {'the banner': banner, 'card two': cardTwo, 'the help button': help};
  return {
    stepsTo: (step: BannerStep): Promise<void> => steps.choose(step),
    verdict: exhibit.getByRole('status', {name: 'what the browser drew'}),
    buttons: littlePage.getByRole('button'),
    raise: littlePage.getByRole('button', {name: 'Raise a banner'}),
    open: littlePage.getByRole('button', {name: 'Open', exact: true}),
    dismiss,
    help,
    startsAtTheLittlePage: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await littlePage.focus();
    },
    takesAPressWhereCardTwoMeetsTheBanner: (pressed: Drawn) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn[pressed], [banner, cardTwo], littlePage),
    takesAPressAtTheBannersEnd: (pressed: Drawn) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn[pressed], [dismiss], littlePage)
  };
};
