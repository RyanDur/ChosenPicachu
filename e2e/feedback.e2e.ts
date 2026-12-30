import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  demosPage, siteFeedback, standInGithub, paintWait, siteFrame, tabKey, clickInPlace
} from './__test_support';

test('a reader finds Feedback on the page they are reading, sends what they found, and opens Feedback again to read it on GitHub', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const posted = await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  await page.goto('demos/tables/');
  await expect(siteFrame(page).title).toHaveText('Demos Tables');

  await test.step('it is there without scrolling, and opens onto its field', async () => {
    await expect(feedback.open).toBeInViewport();
    await feedback.open.click();

    await expect(feedback.dialog).toBeVisible();
    await expect(feedback.words).toBeFocused();
  });

  await test.step('Enter sends the note, about the page the reader is on', async () => {
    await page.keyboard.type('The sort menu hides behind the header.');
    await page.keyboard.press('Enter');

    await expect(feedback.status).toContainText('Sent.');
    await expect(feedback.noteOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
    expect(posted).toHaveLength(1);
    expect(posted[0].variables.title).toBe('Feedback: Demos Tables (/demos/tables/)');
    expect(posted[0].variables.body).toContain('The sort menu hides behind the header.');
  });

  await test.step('closed, it gives the focus back, is still in reach, and says again where the note is', async () => {
    await feedback.close.click();
    await expect(feedback.dialog).toBeHidden();
    await expect(feedback.open).toBeFocused();
    await paintWait.twoFrames(page);

    await clickInPlace(page, feedback.open);

    await expect(feedback.dialog).toBeVisible();
    await expect(feedback.noteOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
  });
});

const closesFeedbackGivingFocusBack = async (page: Page, closing: () => Promise<void>): Promise<void> => {
  await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await expect(feedback.words).toBeFocused();

  await closing();

  await expect(feedback.dialog).toBeHidden();
  await expect(feedback.open).toBeFocused();
};

test('Feedback opened a second time is on its field again, with the words left in it', {tag: '@webkit'}, async ({page}) => {
  await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides');
  await page.keyboard.press('Escape');
  await expect(feedback.dialog).toBeHidden();

  await feedback.open.click();

  await expect(feedback.words).toBeFocused();
  await expect(feedback.words).toHaveValue('The sort menu hides');
});

test('Escape closes Feedback and gives focus back to it', {tag: '@webkit'}, ({page}) => closesFeedbackGivingFocusBack(page, () => page.keyboard.press('Escape')));

test('a click on the veil closes Feedback and gives focus back to it', {tag: '@webkit'}, ({page}) => closesFeedbackGivingFocusBack(page, () => page.mouse.click(5, 5)));

test('Back closes Feedback and gives focus back to it', {tag: '@webkit'}, async ({page}) => {
  await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  const site = siteFrame(page);
  await page.goto('demos/accordions/');
  await site.hydrated();
  await site.home.click();
  await expect(page).toHaveURL(/\/ChosenPicachu\/\?demos-place=accordions$/);
  await feedback.open.click();
  await expect(feedback.words).toBeFocused();

  await page.goBack();

  await expect(page).toHaveURL(/demos\/accordions\/$/);
  await expect(feedback.dialog).toBeHidden();
  await expect(feedback.open).toBeFocused();
});

test('a click inside the dialog’s edge keeps Feedback open', {tag: '@webkit'}, async ({page}) => {
  await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  const edge = await feedback.dialog.boundingBox();
  expect(edge).not.toBeNull();

  await page.mouse.click((edge?.x ?? 0) + 2, (edge?.y ?? 0) + (edge?.height ?? 0) / 2);

  await expect(feedback.dialog).toBeVisible();
});

test('Tab from the open dialog never reaches the Accordions tab on the page behind it', {tag: '@webkit'}, async ({page}) => {
  await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  const nextOnThePageBehind = demosPage(page).tab('Accordions');
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await expect(feedback.words).toBeFocused();

  await tabKey.to(page, nextOnThePageBehind, {within: 8});

  await expect(nextOnThePageBehind).not.toBeFocused();
});

const aNoteSentAndClosed = async (page: Page) => {
  await standInGithub.answers(page);
  const feedback = siteFeedback(page);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides behind the header.');
  await feedback.send.click();
  await expect(feedback.status).toContainText('Sent.');
  await feedback.close.click();
  await expect(feedback.dialog).toBeHidden();
  return feedback;
};

test('on a desk, the rail keeps the sent note’s link once Close shuts the dialog', async ({page}) => {
  const feedback = await aNoteSentAndClosed(page);

  await expect(feedback.keptOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
});

test('a reader on a phone reaches the site menu once the sent note’s dialog closes', {tag: '@iPhone'}, async ({page}) => {
  await aNoteSentAndClosed(page);
  await paintWait.twoFrames(page);

  await clickInPlace(page, siteFrame(page).menu);

  await expect(siteFrame(page).nav).toBeVisible();
});

const githubHoldingItsAnswer = async (page: Page): Promise<() => Promise<void>> => {
  let release = (): void => undefined;
  await standInGithub.answers(page, {answersOnce: new Promise<void>(answered => {
    release = answered;
  })});
  return async () => {
    const answered = page.waitForResponse(response => response.url().endsWith('/feedback-graphql') && response.request().method() === 'POST');
    release();
    await answered;
  };
};

test('on a desk, Send is as wide while a note is sending as it was before', {tag: '@desktop'}, async ({page}) => {
  const answer = await githubHoldingItsAnswer(page);
  const feedback = siteFeedback(page);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides.');
  const before = await feedback.drawnWidthOfSend();

  await feedback.send.click();

  await expect(feedback.status).toHaveText('Sending the note to GitHub.');
  expect(await feedback.drawnWidthOfSend()).toBe(before);
  await answer();
  await expect(feedback.noteOnGitHub).toBeVisible();
});
