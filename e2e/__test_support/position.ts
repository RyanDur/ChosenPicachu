import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {drawingReads} from './drawing-reads';
import {pillSwitch} from './pills';
import {siteFrame} from './site';

type Position = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
type ParentPosition = 'position: relative' | 'not positioned';
type Spot = {x: number; y: number};

const aNotch = 100;

const cornerOf = async (box: Locator): Promise<Spot> => {
  const {x, y} = await boxOf(box);
  return {x, y};
};

const exactly = (text: string): RegExp => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

export const positionExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'Where Second goes', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const positionPills = pillSwitch(page, 'Second’s position is');
  const parentPills = pillSwitch(page, 'And its parent is');
  const whereSecondWent = exhibit.getByRole('status', {name: 'where Second went', exact: true});
  const shownOnceChosen = async (pill: Locator, choose: () => Promise<void>): Promise<void> => {
    await siteFrame(page).hydrated();
    if (await pill.isChecked()) return;
    const before = await whereSecondWent.textContent() ?? '';
    await choose();
    await whereSecondWent.filter({hasNotText: exactly(before)}).waitFor();
  };
  const wheelsTheLittlePage = async (pixels: number): Promise<void> => {
    await littlePage.hover();
    for (let left = pixels; left > 0; left -= aNotch) await page.mouse.wheel(0, Math.min(aNotch, left));
  };
  const boxNamed = (name: string): Locator => littlePage.getByText(name, {exact: true});
  const spotOf = async (name: string): Promise<Spot> => {
    const [namedCorner, pageCorner] = await Promise.all([
      cornerOf(boxNamed(name)),
      cornerOf(littlePage)
    ]);
    return {x: Math.round(namedCorner.x - pageCorner.x), y: Math.round(namedCorner.y - pageCorner.y)};
  };
  return {
    chooses: (position: Position): Promise<void> =>
      shownOnceChosen(positionPills.pill(position), () => positionPills.choose(position)),
    stepsByKeyboard: async (steps: number): Promise<void> => {
      await siteFrame(page).hydrated();
      await positionPills.pill('static').focus();
      for (let step = 0; step < steps; step += 1) {
        await page.keyboard.press('ArrowRight');
      }
    },
    pill: (position: Position): Locator => positionPills.pill(position),
    littlePage,
    choosesParent: (position: ParentPosition): Promise<void> =>
      shownOnceChosen(parentPills.pill(position), () => parentPills.choose(position)),
    parentPill: (position: ParentPosition): Locator => parentPills.pill(position),
    spotOf,
    secondIsOnTopWhereItMeetsFirst: (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(boxNamed('Second'), [boxNamed('First'), boxNamed('Second')]),
    wheelsTheLittlePage
  };
};
