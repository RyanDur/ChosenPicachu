import {boxOf} from './box';
import type {Locator, Page} from '@playwright/test';
import {pillSwitch} from './pills';
import {scrolling} from './scrolling';
import {siteFrame} from './site';

type Build = 'the measured checkbox build' | 'the measured radio build' | 'the checkbox build' | 'the radio build' | 'the inclusive details build' | 'the details build';

const headings: Record<Build, string> = {
  'the measured checkbox build': 'Accordion using checkboxes and a measured height',
  'the measured radio build': 'Accordion using a radio group and a measured height',
  'the checkbox build': 'Accordion using checkboxes and a known height',
  'the radio build': 'Accordion using a radio group and a known height',
  'the inclusive details build': 'Inclusive accordion using details elements',
  'the details build': 'Exclusive accordion using details elements'
};

export type Part = {
  fold: Locator;
  words: Locator;
  comesIntoView: () => Promise<void>;
  open: () => Promise<void>;
  close: () => Promise<void>;
  openByKeyboard: () => Promise<void>;
  closeByKeyboard: () => Promise<void>;
};

type MeasuredPart = Part & {isOpen: () => Promise<boolean>};

const nameOn = (fold: Locator): Locator => fold.getByText(/^\w+$/).first();

const focusAndPress = async (page: Page, control: Locator, key: string, times = 1): Promise<void> => {
  await control.focus();
  for (let press = 0; press < times; press += 1) {
    await page.keyboard.press(key);
  }
};

type Controls = Omit<Part, 'comesIntoView' | 'words'>;

type Where = {page: Page; fold: Locator; exhibit: Locator; index: number};

const wordsIn = (fold: Locator): Locator => fold.getByRole('paragraph', {includeHidden: true});

const readable = (fold: Locator): Pick<Part, 'comesIntoView' | 'words'> => ({
  words: wordsIn(fold),
  comesIntoView: () => fold.scrollIntoViewIfNeeded()
});

const detailsPart = (page: Page, fold: Locator): Controls => ({
  fold,
  open: () => nameOn(fold).click(),
  close: () => nameOn(fold).click(),
  openByKeyboard: () => focusAndPress(page, nameOn(fold), 'Enter'),
  closeByKeyboard: () => focusAndPress(page, nameOn(fold), 'Enter')
});

const checkboxPart = (page: Page, fold: Locator): Controls => ({
  fold,
  open: () => nameOn(fold).click(),
  close: () => nameOn(fold).click(),
  openByKeyboard: () => focusAndPress(page, fold.getByRole('checkbox'), 'Space'),
  closeByKeyboard: () => focusAndPress(page, fold.getByRole('checkbox'), 'Space')
});

const radioPart = ({page, fold, exhibit, index}: Where): Controls => ({
  fold,
  open: () => nameOn(fold).click(),
  close: () => exhibit.getByText('Close', {exact: true}).first().click(),
  openByKeyboard: () => focusAndPress(page, exhibit.getByRole('radio', {name: 'Close', exact: true}), 'ArrowDown', index + 1),
  closeByKeyboard: () => focusAndPress(page, fold.getByRole('radio'), 'ArrowUp', index + 1)
});

const partIn: Record<Build, (where: Where) => Controls> = {
  'the measured checkbox build': ({page, fold}) => checkboxPart(page, fold),
  'the measured radio build': where => radioPart(where),
  'the checkbox build': ({page, fold}) => checkboxPart(page, fold),
  'the radio build': where => radioPart(where),
  'the inclusive details build': ({page, fold}) => detailsPart(page, fold),
  'the details build': ({page, fold}) => detailsPart(page, fold)
};

const exclusiveBuilds: Build[] = ['the measured radio build', 'the radio build', 'the details build'];

const measuredHeightPage = 'demos/accordions/the-measured-height/';

const remembersPage = 'demos/accordions/a-box-remembers-the-fold/';

const platformPage = 'demos/accordions/what-the-platform-gives-now/';

const pageOf: Record<Build, string> = {
  'the measured checkbox build': measuredHeightPage,
  'the measured radio build': measuredHeightPage,
  'the checkbox build': remembersPage,
  'the radio build': remembersPage,
  'the inclusive details build': platformPage,
  'the details build': platformPage
};

const showing = (build: Build): string =>
  `${pageOf[build]}?demos-fold-type=${exclusiveBuilds.includes(build) ? 'exclusive' : 'inclusive'}&demos-fold-motion=reveal`;

const detailsBuilds: Build[] = ['the inclusive details build', 'the details build'];

const closeBarsBeforeTheParts = (build: Build): number => build === 'the radio build' || build === 'the measured radio build' ? 1 : 0;

const tab = (page: Page) => {
  const htmlAlone = page.getByRole('region', {name: 'An accordion in HTML alone', exact: true});
  const howItIsBuilt = page.getByText('How this page builds it', {exact: true});
  const built = (build: Build): Locator =>
    page.getByRole('region', {name: headings[build], exact: true});
  const folds = (build: Build): Locator =>
    detailsBuilds.includes(build) ? built(build).getByRole('group') : built(build).getByRole('listitem');
  const partOf = (build: Build, index: number): Part => {
    const fold = folds(build).nth(index + closeBarsBeforeTheParts(build));
    return {...partIn[build]({page, fold, exhibit: built(build), index}), ...readable(fold)};
  };
  const htmlAloneFold = (name: string): Part & {isOpen: () => Promise<boolean>} => {
    const fold = htmlAlone.getByRole('group').filter({hasText: name});
    return {...detailsPart(page, fold), ...readable(fold), isOpen: () => wordsIn(fold).isVisible()};
  };
  const measuredPart = (index: number): MeasuredPart => {
    const part = partOf('the measured checkbox build', index);
    return {...part, isOpen: () => part.fold.getByRole('checkbox').isChecked()};
  };
  return {
    partLink: (name: string): Locator => page.getByRole('region', {name: 'Accordions', exact: true}).getByRole('link', {name, exact: true}),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    goToMeasured: async (build: 'the measured checkbox build' | 'the measured radio build'): Promise<void> => {
      await page.goto(showing(build));
      await siteFrame(page).hydrated();
      await howItIsBuilt.click();
    },
    showsHowItIsBuilt: (): Promise<void> => howItIsBuilt.click(),
    partOf,
    htmlAloneFold,
    exhibitsSource: page.getByRole('heading', {name: 'The exhibit’s source'}),
    titleOf: (build: Build): Locator => page.getByRole('heading', {name: headings[build], exact: true}),
    followsInThePanel: (part: string): Promise<void> =>
      page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name: part}).click(),
    nextAfterTheRadioBuild: page.getByRole('region', {name: 'A box remembers the fold, and a rule reads it', exact: true})
      .getByRole('link', {name: 'radio', exact: true}),
    tallestMeasuredPart: async (): Promise<MeasuredPart> => {
      const everyFold = folds('the measured checkbox build');
      await everyFold.first().waitFor();
      const parts = (await everyFold.all()).map((_fold, index) => measuredPart(index));
      const heights = await Promise.all(parts.map(async part => (await boxOf(part.words)).height));
      return parts[heights.indexOf(Math.max(...heights))];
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
