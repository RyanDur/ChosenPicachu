import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillsAFingerCannotChoose, pillSwitch, siteFrame} from './__test_support';

const opensTheStory = async (page: Page, story: string): Promise<void> => {
  await siteFrame(page).hydrated();
  await page.getByRole('group', {name: story, exact: true}).getByText(story, {exact: true}).first().click();
};

test.describe('a finger that lands just off a pill\'s middle', {tag: ['@iPhone', '@iPadUpright', '@phoneSideways']}, () => {
  test('every fold type pill on the accordions demo is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/accordions/');

    expect(await pillsAFingerCannotChoose(page, 'fold type')).toEqual([]);
  });

  test('every fold motion pill on an accordions part is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/accordions/the-measured-height/');

    expect(await pillsAFingerCannotChoose(page, 'fold motion')).toEqual([]);
  });

  test('every world pill on the tables demo is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/tables/');

    expect(await pillsAFingerCannotChoose(page, 'world')).toEqual([]);
  });

  test('every pace pill on the drag sort tab is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/drag-and-drop/');

    expect(await pillsAFingerCannotChoose(page, 'pace')).toEqual([]);
  });

  test('every origin pill on the drag sort tab is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/drag-and-drop/');

    expect(await pillsAFingerCannotChoose(page, 'origin')).toEqual([]);
  });

  test('every motion pill on the drag sort tab is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/drag-and-drop/');

    expect(await pillsAFingerCannotChoose(page, 'motion')).toEqual([]);
  });

  test('every card raised pill on the z-index demo is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/why-third-is-on-top/');

    expect(await pillsAFingerCannotChoose(page, 'card raised')).toEqual([]);
  });

  test('every chart pill in the first chart part’s bar is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/charts/draw-the-chart/?parts=hidden');

    expect(await pillsAFingerCannotChoose(page, 'The chart this tutorial builds')).toEqual([]);
  });

  test('every chart pill in the first chart part’s panel is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/charts/draw-the-chart/');

    expect(await pillsAFingerCannotChoose(page, 'The chart this tutorial builds')).toEqual([]);
  });

  test('every step pill on the z-index tab’s pile is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/');

    expect(await pillsAFingerCannotChoose(page, 'Step')).toEqual([]);
  });

  test('every give a z-index to pill on the z-index tab’s pile is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/?raised=first');

    expect(await pillsAFingerCannotChoose(page, 'Give a z-index to')).toEqual([]);
  });

  test('every place the list pill on the popover part is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/why-the-popover-wins/');

    expect(await pillsAFingerCannotChoose(page, 'Place the list')).toEqual([]);
  });

  test('every side pill on the banner recipe’s dial is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/lets-build-this-feature/');
    await opensTheStory(page, 'The user sees the news over the page');

    expect(await pillsAFingerCannotChoose(page, 'side')).toEqual([]);
  });

  test('every align pill on the banner recipe’s dial is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/lets-build-this-feature/');
    await opensTheStory(page, 'The user sees the news over the page');

    expect(await pillsAFingerCannotChoose(page, 'align')).toEqual([]);
  });

  test('every entrance pill on the banner recipe’s dial is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/lets-build-this-feature/');
    await opensTheStory(page, 'The user can have multiple banners');

    expect(await pillsAFingerCannotChoose(page, 'entrance')).toEqual([]);
  });

  test('every stack pill on the banner recipe’s dial is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/lets-build-this-feature/');
    await opensTheStory(page, 'The user can have multiple banners');

    expect(await pillsAFingerCannotChoose(page, 'stack')).toEqual([]);
  });

  test('every position pill on how position places a box is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/how-position-places-a-box/');

    expect(await pillsAFingerCannotChoose(page, 'Second’s position is')).toEqual([]);
  });

  test('every card A wears pill on what else forms a stacking context is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/what-else-forms-a-stacking-context/');

    expect(await pillsAFingerCannotChoose(page, 'Card A wears')).toEqual([]);
  });

  test('every build the menu pill on let’s build this feature is chosen by a finger that lands just off its middle', async ({page}) => {
    await page.goto('demos/z-index/lets-build-this-feature/');

    expect(await pillsAFingerCannotChoose(page, 'Build the menu')).toEqual([]);
  });
});

test('the pill chosen is checked, and the pill left behind is not', {tag: ['@iPhone', '@desktop']}, async ({page}) => {
  await page.goto('demos/tables/');
  const world = pillSwitch(page, 'world');
  await expect(world.pill('React')).toBeChecked();

  await world.choose('Vanilla');

  await expect(world.pill('Vanilla')).toBeChecked();
  await expect(world.pill('React')).not.toBeChecked();
});
