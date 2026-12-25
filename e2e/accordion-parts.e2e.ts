import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordions, partFoot, pillSwitch, siteBars, siteFrame} from './__test_support';

test('a reader follows a box remembers the fold from the accordions tab to its page, with the known-height fold at its top', async ({page}) => {
  await page.goto('demos/accordions/');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('A box remembers the fold, and a rule reads it').click();

  await expect(page).toHaveURL(/demos\/accordions\/a-box-remembers-the-fold\/$/);
  await expect(accordions.tab(page).partTitle('A box remembers the fold, and a rule reads it')).toBeVisible();
  await expect(accordions.tab(page).titleOf('the radio build')).toBeVisible();
});

test('a box remembers the fold’s page builds its fold with the fold type chosen on the tab', async ({page}) => {
  await page.goto('demos/accordions/?demos-fold-type=inclusive&demos-fold-motion=drawer');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('A box remembers the fold, and a rule reads it').click();

  await expect(page).toHaveURL(/demos\/accordions\/a-box-remembers-the-fold\/\?demos-fold-type=inclusive&demos-fold-motion=drawer$/);
  await expect(accordions.tab(page).titleOf('the checkbox build')).toBeVisible();
});

test('a reader follows the measured height from the accordions tab to its page, with the fold it measures at its top', async ({page}) => {
  await page.goto('demos/accordions/');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('The measured height').click();

  await expect(page).toHaveURL(/demos\/accordions\/the-measured-height\/$/);
  await expect(accordions.tab(page).partTitle('The measured height')).toBeVisible();
  await expect(accordions.plainFold(page).frame).toBeVisible();
});

test('the measured height’s page builds its fold with the fold type chosen on the tab', async ({page}) => {
  await page.goto('demos/accordions/?demos-fold-type=inclusive&demos-fold-motion=drawer');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('The measured height').click();
  await accordions.tab(page).opensHowItIsBuilt();

  await expect(page).toHaveURL(/demos\/accordions\/the-measured-height\/\?demos-fold-type=inclusive&demos-fold-motion=drawer$/);
  await expect(accordions.tab(page).titleOf('the measured checkbox build')).toBeVisible();
});

test('a reader follows the measured height’s foot on to what the platform gives now, with the dials kept', async ({page}) => {
  await page.goto('demos/accordions/the-measured-height/?demos-fold-type=exclusive&demos-fold-motion=drawer');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 5. What the platform gives now').click();

  await expect(page).toHaveURL(/demos\/accordions\/what-the-platform-gives-now\/\?demos-fold-type=exclusive&demos-fold-motion=drawer$/);
  await expect(accordions.tab(page).titleOf('the details build')).toBeVisible();
});

test('a reader follows what the platform gives now’s foot on to how a sliding fold moves, with the dials kept', async ({page}) => {
  await page.goto('demos/accordions/what-the-platform-gives-now/?demos-fold-type=exclusive&demos-fold-motion=drawer');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 6. How a sliding fold moves').click();

  await expect(page).toHaveURL(/demos\/accordions\/how-a-sliding-fold-moves\/\?demos-fold-type=exclusive&demos-fold-motion=drawer$/);
  await expect(accordions.tab(page).partTitle('How a sliding fold moves')).toBeVisible();
});

test('a reader opens how a sliding fold moves from the tab, and its details fold is built with the dials chosen there', async ({page}) => {
  await page.goto('demos/accordions/?demos-fold-type=inclusive&demos-fold-motion=drawer');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('How a sliding fold moves').click();

  await expect(page).toHaveURL(/demos\/accordions\/how-a-sliding-fold-moves\/\?demos-fold-type=inclusive&demos-fold-motion=drawer$/);
  await expect(accordions.tab(page).titleOf('the inclusive details build')).toBeVisible();
});

test('a reader follows the panel from the max-height guess to what the platform gives now, with the fold choices carried', async ({page}) => {
  await page.goto('demos/accordions/the-max-height-guess/?demos-fold-type=inclusive&demos-fold-motion=drawer');
  await siteFrame(page).hydrated();

  await accordions.tab(page).followsInThePanel('What the platform gives now');

  await expect(page).toHaveURL(/demos\/accordions\/what-the-platform-gives-now\/\?demos-fold-type=inclusive&demos-fold-motion=drawer$/);
  await expect(accordions.tab(page).titleOf('the inclusive details build')).toBeVisible();
});

test('a reader on the max-height guess finds no fold dial, since it has no fold for a dial to change', async ({page}) => {
  await page.goto('demos/accordions/the-max-height-guess/');
  await siteFrame(page).hydrated();

  await expect(accordions.tab(page).partTitle('The max-height guess')).toBeVisible();
  await expect(accordions.tab(page).dial('fold type')).toHaveCount(0);
  await expect(accordions.tab(page).dial('fold motion')).toHaveCount(0);
});

test('a reader who chooses Exclusive and Static on a box remembers the fold keeps them through the max-height guess to the measured height', async ({page}) => {
  await page.goto('demos/accordions/a-box-remembers-the-fold/?demos-fold-type=inclusive&demos-fold-motion=drawer');
  await pillSwitch(page, 'fold type').choose('Exclusive');
  await pillSwitch(page, 'fold motion').choose('Static');
  await expect(page).toHaveURL(/\?demos-fold-type=exclusive&demos-fold-motion=static$/);
  const foot = partFoot(page);

  await foot.link('Next: 3. The max-height guess').click();
  await expect(accordions.tab(page).partTitle('The max-height guess')).toBeVisible();
  await foot.link('Next: 4. The measured height').click();

  await expect(page).toHaveURL(/demos\/accordions\/the-measured-height\/\?demos-fold-type=exclusive&demos-fold-motion=static$/);
  await expect.poll(pillSwitch(page, 'fold type').chosen).toBe('Exclusive');
  await expect.poll(pillSwitch(page, 'fold motion').chosen).toBe('Static');
});

test('a reader who follows a part’s heading from the parts index finds the heading in view, clear of the site’s bars', {tag: [
  '@phone', '@phoneSideways', '@shortPhoneSideways', '@iPhone', '@iPadSplitView', '@iPadUpright', '@iPadSideways',
  '@iPadUprightWindow', '@iPadSidewaysWindow', '@desktop', '@shortDesktopWindow', '@iPad13Upright', '@iPad11Upright',
  '@splitViewWide', '@justPastAPhone'
]}, async ({page}) => {
  const heading = accordions.tab(page).partTitle('An accordion in HTML alone');
  await page.goto('demos/accordions/');
  await siteFrame(page).hydrated();

  await accordions.tab(page).partLink('An accordion in HTML alone').click();

  await expect(heading).toBeInViewport();
  await expect.poll(() => siteBars(page).cover(heading)).toBe(false);
});
