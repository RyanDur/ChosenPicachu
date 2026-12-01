import {not} from '@ryandur/sand';
import {boxOf} from './box';
import type {Locator, Page} from '@playwright/test';
import {siteFrame} from './site';

export type Build = 'the measured checkbox build' | 'the measured radio build' | 'the checkbox build' | 'the radio build' | 'the inclusive details build' | 'the details build';

const builds: Build[] = ['the checkbox build', 'the radio build', 'the inclusive details build', 'the details build'];

const measuredBuilds: Build[] = ['the measured checkbox build', 'the measured radio build'];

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
  showsText: () => Promise<boolean>;
  open: () => Promise<void>;
  close: () => Promise<void>;
  openByKeyboard: () => Promise<void>;
  isOpen: () => Promise<boolean>;
};

const nameOn = (fold: Locator): Locator => fold.getByText(/^\w+$/).first();

const focusAndPress = async (page: Page, control: Locator, key: string, times = 1): Promise<void> => {
  await control.focus();
  for (let press = 0; press < times; press += 1) {
    await page.keyboard.press(key);
  }
};

type Controls = Omit<Part, 'showsText' | 'words'>;

type Where = {page: Page; fold: Locator; exhibit: Locator; index: number};

const wordsIn = (fold: Locator): Locator => fold.getByRole('paragraph', {includeHidden: true});

const textShownIn = (fold: Locator) => async (): Promise<boolean> => {
  const text = wordsIn(fold);
  if (not(await text.isVisible())) {
    return false;
  }
  await fold.scrollIntoViewIfNeeded();
  return text.evaluate(element => new Promise<boolean>(resolve => {
    const watch = new IntersectionObserver(([seen]) => {
      watch.disconnect();
      resolve(seen.intersectionRatio > 0);
    });
    watch.observe(element);
  }));
};

const readable = (fold: Locator): Pick<Part, 'showsText' | 'words'> => ({
  words: wordsIn(fold),
  showsText: textShownIn(fold)
});

const detailsPart = (page: Page, fold: Locator): Controls => ({
  fold,
  open: () => nameOn(fold).click(),
  close: () => nameOn(fold).click(),
  openByKeyboard: () => focusAndPress(page, nameOn(fold), 'Enter'),
  isOpen: () => fold.evaluate(details => details.hasAttribute('open'))
});

const checkboxPart = (page: Page, fold: Locator): Controls => ({
  fold,
  open: () => nameOn(fold).click(),
  close: () => nameOn(fold).click(),
  openByKeyboard: () => focusAndPress(page, fold.getByRole('checkbox'), 'Space'),
  isOpen: () => fold.getByRole('checkbox').isChecked()
});

const radioPart = ({page, fold, exhibit, index}: Where): Controls => ({
  fold,
  open: () => nameOn(fold).click(),
  close: () => exhibit.getByText('Close', {exact: true}).first().click(),
  openByKeyboard: () => focusAndPress(page, exhibit.getByRole('radio', {name: 'Close', exact: true}), 'ArrowDown', index + 1),
  isOpen: () => fold.getByRole('radio').isChecked()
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

const showing = (build: Build, foldMotion: 'reveal' | 'drawer' | 'static' = 'reveal'): string =>
  `${pageOf[build]}?demos-fold-type=${exclusiveBuilds.includes(build) ? 'exclusive' : 'inclusive'}&demos-fold-motion=${foldMotion}`;

const detailsBuilds: Build[] = ['the inclusive details build', 'the details build'];

const closeBarsBeforeTheParts = (build: Build): number => build === 'the radio build' || build === 'the measured radio build' ? 1 : 0;

const pressedOnceItStartsMoving = async (fold: Locator, first: Locator, second: Locator): Promise<void> =>
  fold.evaluate((element, {firstPress, secondPress}) => new Promise<void>((resolve, reject) => {
    if (!(element instanceof HTMLElement && firstPress instanceof HTMLElement && secondPress instanceof HTMLElement)) {
      reject(new Error('the fold or a press is not an element that can be clicked'));
      return;
    }
    const started = (event: TransitionEvent): void => {
      if (event.propertyName !== 'height') return;
      element.removeEventListener('transitionstart', started);
      secondPress.click();
      resolve();
    };
    element.addEventListener('transitionstart', started);
    firstPress.click();
  }), {firstPress: await first.elementHandle(), secondPress: await second.elementHandle()});

const tab = (page: Page) => {
  const htmlAlone = page.getByRole('region', {name: 'An accordion in HTML alone', exact: true}).first();
  const built = (build: Build): Locator =>
    page.getByRole('region', {name: headings[build], exact: true}).first();
  const folds = (build: Build): Locator =>
    detailsBuilds.includes(build) ? built(build).getByRole('group') : built(build).getByRole('listitem');
  const pressesOfTheFirstPart = (build: Build): {opens: Locator; shuts: Locator} => {
    const fold = folds(build).nth(closeBarsBeforeTheParts(build));
    const opens = fold.getByRole(exclusiveBuilds.includes(build) ? 'radio' : 'checkbox');
    return {opens, shuts: exclusiveBuilds.includes(build) ? built(build).getByRole('radio', {name: 'Close', exact: true}).first() : opens};
  };
  const partOf = (build: Build, index: number): Part => {
    const fold = folds(build).nth(index + closeBarsBeforeTheParts(build));
    return {...partIn[build]({page, fold, exhibit: built(build), index}), ...readable(fold)};
  };
  const htmlAloneFold = (name: string): Part & {closeByKeyboard: () => Promise<void>} => {
    const fold = htmlAlone.getByRole('group').filter({hasText: name});
    return {...detailsPart(page, fold), ...readable(fold), closeByKeyboard: () => focusAndPress(page, nameOn(fold), 'Enter')};
  };
  const partsOf = async (build: Build): Promise<Part[]> =>
    (await folds(build).all()).slice(closeBarsBeforeTheParts(build)).map((_fold, index) => partOf(build, index));
  return {
    partLink: (name: string): Locator => page.getByRole('region', {name: 'Accordions'}).getByRole('link', {name, exact: true}),
    partTitle: (name: string): Locator => page.getByRole('heading', {level: 2, name, exact: true}),
    goTo: async (build: Build): Promise<void> => {
      await page.goto(showing(build));
      await siteFrame(page).hydrated();
      if (measuredBuilds.includes(build)) {
        await page.getByText('How this page builds it', {exact: true}).click();
      }
    },
    partOf,
    htmlAloneFold,
    htmlAloneFolds: (): Part[] => ['basalt', 'cinder', 'meadow'].map(htmlAloneFold),
    choosesTheFoldTypeInTheExhibit: async (pill: 'Inclusive' | 'Exclusive'): Promise<void> => {
      await siteFrame(page).hydrated();
      const foldType = htmlAlone.getByRole('group', {name: 'fold type', exact: true});
      await foldType.getByText(pill, {exact: true}).click();
      await foldType.getByRole('radio', {name: pill, exact: true, checked: true, includeHidden: true}).waitFor({state: 'attached'});
    },
    holdsFocus: (build: Build): Promise<boolean> =>
      built(build).evaluate(exhibit => exhibit.contains(document.activeElement)),
    firstPartOf: (build: Build): Part => partOf(build, 0),
    opensTheFirstPartThenChoosesOnceItStartsMoving: async (build: Build, motion: 'Static'): Promise<void> => {
      await siteFrame(page).hydrated();
      await pressedOnceItStartsMoving(partOf(build, 0).fold, pressesOfTheFirstPart(build).opens,
        page.getByRole('group', {name: 'fold motion'}).getByRole('radio', {name: motion}));
    },
    closesThenOpensTheFirstPartInOneFrame: async (build: Build): Promise<void> => {
      await siteFrame(page).hydrated();
      const {opens, shuts} = pressesOfTheFirstPart(build);
      await shuts.evaluate((shut, open) => {
        if (!(shut instanceof HTMLElement && open instanceof HTMLElement)) {
          throw new Error('a press is not an element that can be clicked');
        }
        shut.click();
        open.click();
      }, await opens.elementHandle());
    },
    partsOf
  };
};

const rememberedFolds = (page: Page): Locator =>
  page.getByRole('region', {name: /and a known height$/}).getByRole('radio');

const rememberedFoldLabels = async (page: Page): Promise<string[]> =>
  rememberedFolds(page)
    .evaluateAll(toggles => toggles.map(toggle =>
      toggle instanceof HTMLInputElement ? toggle.labels?.[0]?.textContent ?? '' : ''));

const textBelow = async (around: Locator, inside: Locator): Promise<number> => {
  const [outer, inner] = await Promise.all([boxOf(around), boxOf(inside)]);
  return inner.y + inner.height - outer.y - outer.height;
};

const plainFoldTitle = 'The fold’s own page';

const plainFold = (page: Page) => {
  const frame = page.getByTitle(plainFoldTitle);
  const inside = frame.contentFrame();
  const bar = inside.getByText('measured', {exact: true});
  const panel = inside.getByRole('region', {name: 'measured', includeHidden: true});
  const text = panel.getByRole('paragraph', {includeHidden: true});
  return {
    bar,
    text,
    countsFrameLoads: async (): Promise<void> => {
      await page.addInitScript(title => {
        document.addEventListener('load', event => {
          if (event.target instanceof HTMLIFrameElement && event.target.title === title) {
            Reflect.set(window, 'plainFoldLoads', Number(Reflect.get(window, 'plainFoldLoads') ?? 0) + 1);
          }
        }, true);
      }, plainFoldTitle);
    },
    frameLoaded: (): Promise<boolean> => page.evaluate(() => Number(Reflect.get(window, 'plainFoldLoads') ?? 0) > 0),
    goTo: async (): Promise<void> => {
      await page.goto(measuredHeightPage);
      await panel.evaluate(() => new Promise<void>(loaded => {
        if (document.readyState === 'complete') loaded();
        else window.addEventListener('load', () => loaded());
      }));
    },
    textBelowItsPanel: (): Promise<number> => textBelow(panel, text),
    textBelowTheFrame: (): Promise<number> => textBelow(frame, text)
  };
};

export const accordions = {
  builds,
  measuredBuilds,
  measuredHeightPage,
  showing,
  nameOn,
  tab,
  plainFold,
  rememberedFolds,
  rememberedFoldLabels,
  textBelow
};
