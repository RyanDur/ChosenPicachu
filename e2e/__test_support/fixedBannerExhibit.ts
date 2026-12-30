import type {Locator, Page} from '@playwright/test';
import {drawingOverlap} from './drawingOverlap';
import {pillSwitch} from './pillSwitch';

type BannerStep = '1 · Written in a card' | '2 · Moved to the page' | '3 · A bigger number arrives';
type LittlePageBox = 'the banner' | 'card two' | 'the help button';

export const fixedBannerExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'A fixed banner, in a card and on the page', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const steps = pillSwitch(page, 'Step');
  const banner = littlePage.getByRole('paragraph').filter({hasText: /^Banner · 9999/});
  const cardTwo = littlePage.getByText('Card two · 1', {exact: true});
  const dismiss = littlePage.getByRole('button', {name: 'Dismiss the banner'});
  const help = littlePage.getByRole('button', {name: 'Help · 10000'});
  const drawn: Record<LittlePageBox, Locator> = {'the banner': banner, 'card two': cardTwo, 'the help button': help};
  return {
    stepsTo: (step: BannerStep): Promise<void> => steps.choose(step),
    takesAPressWhereCardTwoMeetsTheBanner: (pressed: LittlePageBox) => (): Promise<boolean> =>
      drawingOverlap.takesAPressWhereAllMeet(drawn[pressed], [banner, cardTwo], littlePage),
    takesAPressAtTheBannersEnd: (pressed: LittlePageBox) => (): Promise<boolean> =>
      drawingOverlap.takesAPressWhereAllMeet(drawn[pressed], [dismiss], littlePage)
  };
};
