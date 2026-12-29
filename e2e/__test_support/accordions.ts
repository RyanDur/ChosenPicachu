import {boxOf} from './box';
import type {Locator, Page} from '@playwright/test';
import {pillSwitch} from './pills';
import {scrolling} from './scrolling';
import {siteFrame} from './site';

type BuildName = 'the measured checkbox build' | 'the measured radio build' | 'the checkbox build' | 'the radio build' | 'the inclusive details build' | 'the details build';

const headings: Record<BuildName, string> = {
  'the measured checkbox build': 'Accordion using checkboxes and a measured height',
  'the measured radio build': 'Accordion using a radio group and a measured height',
  'the checkbox build': 'Accordion using checkboxes and a known height',
  'the radio build': 'Accordion using a radio group and a known height',
  'the inclusive details build': 'Inclusive accordion using details elements',
  'the details build': 'Exclusive accordion using details elements'
};

export type Fold = {
  whole: Locator;
  words: Locator;
  comesIntoView: () => Promise<void>;
  open: () => Promise<void>;
  close: () => Promise<void>;
  openByKeyboard: () => Promise<void>;
  closeByKeyboard: () => Promise<void>;
};

type MeasuredFold = Fold & {isOpen: () => Promise<boolean>};

const nameOn = (fold: Locator): Locator => fold.getByText(/^\w+$/).first();

const focusAndPress = async (page: Page, control: Locator, key: string, times = 1): Promise<void> => {
  await control.focus();
  for (let press = 0; press < times; press += 1) {
    await page.keyboard.press(key);
  }
};

type Controls = Omit<Fold, 'comesIntoView' | 'words'>;

type Where = {page: Page; fold: Locator; exhibit: Locator; index: number};

const wordsIn = (fold: Locator): Locator => fold.getByRole('paragraph', {includeHidden: true});

const readable = (fold: Locator): Pick<Fold, 'comesIntoView' | 'words'> => ({
  words: wordsIn(fold),
  comesIntoView: () => fold.scrollIntoViewIfNeeded()
});

const detailsFold = (page: Page, fold: Locator): Controls => ({
  whole: fold,
  open: () => nameOn(fold).click(),
  close: () => nameOn(fold).click(),
  openByKeyboard: () => focusAndPress(page, nameOn(fold), 'Enter'),
  closeByKeyboard: () => focusAndPress(page, nameOn(fold), 'Enter')
});

const checkboxFold = (page: Page, fold: Locator): Controls => ({
  whole: fold,
  open: () => nameOn(fold).click(),
  close: () => nameOn(fold).click(),
  openByKeyboard: () => focusAndPress(page, fold.getByRole('checkbox'), 'Space'),
  closeByKeyboard: () => focusAndPress(page, fold.getByRole('checkbox'), 'Space')
});

const radioFold = ({page, fold, exhibit, index}: Where): Controls => ({
  whole: fold,
  open: () => nameOn(fold).click(),
  close: () => exhibit.getByText('Close', {exact: true}).first().click(),
  openByKeyboard: () => focusAndPress(page, exhibit.getByRole('radio', {name: 'Close', exact: true}), 'ArrowDown', index + 1),
  closeByKeyboard: () => focusAndPress(page, fold.getByRole('radio'), 'ArrowUp', index + 1)
});

const foldIn: Record<BuildName, (where: Where) => Controls> = {
  'the measured checkbox build': ({page, fold}) => checkboxFold(page, fold),
  'the measured radio build': where => radioFold(where),
  'the checkbox build': ({page, fold}) => checkboxFold(page, fold),
  'the radio build': where => radioFold(where),
  'the inclusive details build': ({page, fold}) => detailsFold(page, fold),
  'the details build': ({page, fold}) => detailsFold(page, fold)
};

const exclusiveBuilds: BuildName[] = ['the measured radio build', 'the radio build', 'the details build'];

const measuredHeightPage = 'demos/accordions/the-measured-height/';

const remembersPage = 'demos/accordions/a-box-remembers-the-fold/';

const platformPage = 'demos/accordions/what-the-platform-gives-now/';

const pageOf: Record<BuildName, string> = {
  'the measured checkbox build': measuredHeightPage,
  'the measured radio build': measuredHeightPage,
  'the checkbox build': remembersPage,
  'the radio build': remembersPage,
  'the inclusive details build': platformPage,
  'the details build': platformPage
};

const showing = (build: BuildName): string =>
  `${pageOf[build]}?demos-fold-type=${exclusiveBuilds.includes(build) ? 'exclusive' : 'inclusive'}&demos-fold-motion=reveal`;

const detailsBuilds: BuildName[] = ['the inclusive details build', 'the details build'];

const closeBarsBeforeTheFolds = (build: BuildName): number => build === 'the radio build' || build === 'the measured radio build' ? 1 : 0;

const tab = (page: Page) => {
  const htmlAlone = page.getByRole('region', {name: 'An accordion in HTML alone', exact: true});
  const howItIsBuilt = page.getByText('How this page builds it', {exact: true});
  const built = (build: BuildName): Locator =>
    page.getByRole('region', {name: headings[build], exact: true});
  const folds = (build: BuildName): Locator =>
    detailsBuilds.includes(build) ? built(build).getByRole('group') : built(build).getByRole('listitem');
  const foldOf = (build: BuildName, index: number): Fold => {
    const fold = folds(build).nth(index + closeBarsBeforeTheFolds(build));
    return {...foldIn[build]({page, fold, exhibit: built(build), index}), ...readable(fold)};
  };
  const htmlAloneFold = (name: string): Fold & {isOpen: () => Promise<boolean>} => {
    const fold = htmlAlone.getByRole('group').filter({hasText: name});
    return {...detailsFold(page, fold), ...readable(fold), isOpen: () => wordsIn(fold).isVisible()};
  };
  const measuredFold = (index: number): MeasuredFold => {
    const fold = foldOf('the measured checkbox build', index);
    return {...fold, isOpen: () => fold.whole.getByRole('checkbox').isChecked()};
  };
  return {
    partLink: (name: string): Locator => page.getByRole('region', {name: 'Accordions', exact: true}).getByRole('link', {name, exact: true}),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    goToMeasured: async (build: 'the measured checkbox build' | 'the measured radio build'): Promise<void> => {
      await page.goto(showing(build));
      await siteFrame(page).hydrated();
      await howItIsBuilt.click();
    },
    opensHowItIsBuilt: (): Promise<void> => howItIsBuilt.click(),
    foldOf,
    htmlAloneFold,
    exhibitsSource: page.getByRole('heading', {name: 'The exhibit’s source'}),
    titleOf: (build: BuildName): Locator => page.getByRole('heading', {name: headings[build], exact: true}),
    followsInThePanel: (part: string): Promise<void> =>
      page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name: part}).click(),
    nextAfterTheRadioBuild: page.getByRole('region', {name: 'A box remembers the fold, and a rule reads it', exact: true})
      .getByRole('link', {name: 'radio', exact: true}),
    tallestMeasuredFold: async (): Promise<MeasuredFold> => {
      const everyFold = folds('the measured checkbox build');
      await everyFold.first().waitFor();
      const measured = (await everyFold.all()).map((_fold, index) => measuredFold(index));
      const heights = await Promise.all(measured.map(async fold => (await boxOf(fold.words)).height));
      return measured[heights.indexOf(Math.max(...heights))];
    }
  };
};

const firstRememberedFold = (page: Page): Locator =>
  page.getByRole('region', {name: /and a known height$/}).getByRole('radio').first();

const rememberedFoldLabels = (page: Page): Promise<string[]> => pillSwitch(page, 'folds').names();

const textBelow = async (around: Locator, inside: Locator): Promise<number> => {
  const [outer, inner] = await Promise.all([boxOf(around), boxOf(inside)]);
  return inner.y + inner.height - outer.y - outer.height;
};

const plainFold = (page: Page) => {
  const frame = page.getByTitle('The fold’s own page');
  const inside = frame.contentFrame();
  const bar = inside.getByText('measured', {exact: true});
  const panel = inside.getByRole('region', {name: 'measured', includeHidden: true});
  const text = panel.getByRole('paragraph', {includeHidden: true});
  return {
    bar,
    text,
    couldNotBeAssembled: page.getByRole('alert'),
    comesByItsLink: async (): Promise<void> => {
      const attached = page.waitForEvent('frameattached');
      await tab(page).partLink('The measured height').click();
      await (await attached).waitForLoadState();
      await scrolling.twoFramesLater(page);
    },
    goTo: async (): Promise<void> => {
      const filled = page.waitForEvent('framenavigated', moved => moved.url() === 'about:srcdoc');
      await page.goto(measuredHeightPage);
      await (await filled).waitForLoadState();
    },
    textBelowItsPanel: (): Promise<number> => textBelow(panel, text),
    textBelowTheFrame: (): Promise<number> => textBelow(frame, text)
  };
};

export const accordions = {
  measuredHeightPage,
  showing,
  nameOn,
  textOf: (fold: Locator): Locator => fold.getByRole('region'),
  boxOn: (fold: Locator): Locator => fold.getByRole('checkbox'),
  tab,
  plainFold,
  firstRememberedFold,
  rememberedFoldLabels,
  textBelow
};
