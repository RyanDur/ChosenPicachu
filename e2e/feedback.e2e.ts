import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {demosPage, feedbackOn, github, scrolling, siteFrame, tabsTo} from './__test_support';

const findsFeedbackWithoutScrolling = async (page: Page, path: string): Promise<void> => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto(path);

  await expect(feedback.open).toBeInViewport();
  await feedback.open.click();

  await expect(feedback.dialog).toBeVisible();
  await expect(feedback.words).toBeFocused();
};

test.describe('a reader on a desk or an upright phone', {tag: '@iPhone'}, () => {
  test('finds Feedback on the home page without scrolling and opens it onto the field', ({page}) =>
    findsFeedbackWithoutScrolling(page, ''));

  test('finds Feedback on the accordions tab without scrolling and opens it onto the field', ({page}) =>
    findsFeedbackWithoutScrolling(page, 'demos/accordions/'));

  test('finds Feedback on the tables tab without scrolling and opens it onto the field', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, ({page}) =>
    findsFeedbackWithoutScrolling(page, 'demos/tables/'));
});

const closesFeedbackGivingFocusBack = async (page: Page, closing: () => Promise<void>): Promise<void> => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await expect(feedback.words).toBeFocused();

  await closing();

  await expect(feedback.dialog).toBeHidden();
  await expect(feedback.open).toBeFocused();
};

test('Feedback opened a second time is on its field again, with the words left in it', {tag: ['@chromium', '@webkit']}, async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides');
  await page.keyboard.press('Escape');
  await expect(feedback.dialog).toBeHidden();

  await feedback.open.click();

  await expect(feedback.words).toBeFocused();
  await expect(feedback.words).toHaveValue('The sort menu hides');
});

test('Escape closes Feedback and gives focus back to it', {tag: ['@chromium', '@webkit']}, ({page}) => closesFeedbackGivingFocusBack(page, () => page.keyboard.press('Escape')));

test('Cancel closes Feedback and gives focus back to it', ({page}) => closesFeedbackGivingFocusBack(page, () => feedbackOn(page).cancel.click()));

test('a click on the veil closes Feedback and gives focus back to it', {tag: ['@chromium', '@webkit']}, ({page}) => closesFeedbackGivingFocusBack(page, () => page.mouse.click(5, 5)));

test('Back closes Feedback and gives focus back to it', {tag: ['@chromium', '@webkit']}, async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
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

test('a click inside the dialog’s edge keeps Feedback open', {tag: ['@chromium', '@webkit']}, async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  const edge = await feedback.dialog.boundingBox();
  expect(edge).not.toBeNull();

  await page.mouse.click((edge?.x ?? 0) + 2, (edge?.y ?? 0) + (edge?.height ?? 0) / 2);

  await expect(feedback.dialog).toBeVisible();
});

test('Tab from the open dialog never reaches the Accordions tab on the page behind it', {tag: ['@chromium', '@webkit']}, async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  const nextOnThePageBehind = demosPage(page).tab('Accordions');
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await expect(feedback.words).toBeFocused();

  await tabsTo(page, nextOnThePageBehind, {within: 8});

  await expect(nextOnThePageBehind).not.toBeFocused();
});

test('an empty note is not sent, and the reader is put on the field it needs, where a note they write is the only one sent', async ({page}) => {
  const posted = await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();

  await feedback.reach.press('Enter');

  await expect(feedback.words).toBeFocused();
  await feedback.words.press('Enter');
  await expect(feedback.dialog).toBeVisible();
  await feedback.words.pressSequentially('The sort menu hides behind the header.');
  await feedback.reach.press('Enter');
  await expect(feedback.status).toContainText('Sent.');
  expect(posted).toHaveLength(1);
  expect(posted[0].variables.body).toContain('The sort menu hides behind the header.');
});

const enterSendsOntoSent = async (page: Page, field: 'words' | 'reach'): Promise<void> => {
  const posted = await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/tables/');
  await expect(siteFrame(page).title).toHaveText('Demos Tables');
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides behind the header.');
  await feedback.reach.pressSequentially('reader@example.test');

  await feedback[field].press('Enter');

  await expect(feedback.status).toContainText('Sent.');
  expect(posted).toHaveLength(1);
  await expect(feedback.noteOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
  expect(posted[0].variables.title).toBe('Feedback: Demos Tables (/demos/tables/)');
  expect(posted[0].variables.body).toContain('The sort menu hides behind the header.');
};

test('Enter in the note field sends, and the dialog says where the note is on GitHub', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, ({page}) => enterSendsOntoSent(page, 'words'));

test('Enter in the reach field sends, and the dialog says where the note is on GitHub', ({page}) => enterSendsOntoSent(page, 'reach'));

const writesANoteInFeedback = async (page: Page) => {
  const posted = await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/tables/');
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides behind the header.');
  return {posted, feedback};
};

test('Enter on Send sends the note once', async ({page}) => {
  const {posted, feedback} = await writesANoteInFeedback(page);

  await feedback.send.press('Enter');

  await expect(feedback.status).toContainText('Sent.');
  expect(posted).toHaveLength(1);
});

test('Enter on Cancel closes Feedback, and the note stays unsent', async ({page}) => {
  const {posted, feedback} = await writesANoteInFeedback(page);

  await feedback.cancel.press('Enter');

  await expect(feedback.dialog).toBeHidden();
  await feedback.open.click();
  await expect(feedback.words).toHaveValue('The sort menu hides behind the header.');
  await expect(feedback.cancel).toBeVisible();
  await expect(feedback.status).toBeEmpty();
  expect(posted).toHaveLength(0);
});

const aNoteGitHubHas = async (page: Page) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  await feedback.open.click();
  await feedback.words.pressSequentially('The sort menu hides behind the header.');
  await feedback.send.click();
  await expect(feedback.status).toContainText('Sent.');
  return feedback;
};

test('on a desk, the rail keeps the sent note’s link once Close shuts the dialog', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const feedback = await aNoteGitHubHas(page);

  await feedback.close.click();

  await expect(feedback.dialog).toBeHidden();
  await expect(feedback.keptOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
});

const sentAndClosed = async (page: Page): Promise<void> => {
  const feedback = await aNoteGitHubHas(page);
  await feedback.close.click();
  await expect(feedback.dialog).toBeHidden();
  await scrolling.twoFramesLater(page);
};

test.describe('a phone on a page with tabs', {tag: '@iPhone'}, () => {
  test('reaches Feedback once the sent note’s dialog closes', async ({page}) => {
    await sentAndClosed(page);

    await scrolling.clickWhereItIs(page, feedbackOn(page).open);

    await expect(feedbackOn(page).dialog).toBeVisible();
  });

  test('reaches a tab once the sent note’s dialog closes', async ({page}) => {
    await sentAndClosed(page);

    const charts = demosPage(page).tab('Previous tab: Charts');
    await charts.scrollIntoViewIfNeeded();
    await scrolling.twoFramesLater(page);

    await scrolling.clickWhereItIs(page, charts);

    await expect(page).toHaveURL(/demos\/charts\/$/);
  });

  test('reaches the site menu once the sent note’s dialog closes', async ({page}) => {
    await sentAndClosed(page);

    await scrolling.clickWhereItIs(page, siteFrame(page).menu);

    await expect(siteFrame(page).nav).toBeVisible();
  });
});

const githubHoldingItsAnswer = async (page: Page): Promise<() => Promise<void>> => {
  let release = (): void => undefined;
  await github.answers(page, {answersOnce: new Promise<void>(answered => {
    release = answered;
  })});
  return async () => {
    const answered = page.waitForResponse(response => response.url().endsWith('/feedback-graphql') && response.request().method() === 'POST');
    release();
    await answered;
  };
};

const aNoteSendingWhileGitHubHoldsIt = async (page: Page, words: string) => {
  const answer = await githubHoldingItsAnswer(page);
  const feedback = feedbackOn(page);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  await feedback.open.click();
  await feedback.words.pressSequentially(words);
  await feedback.send.click();
  await expect(feedback.status).toHaveText('Sending the note to GitHub.');
  return {feedback, answer};
};

test.describe('a phone', {tag: '@iPhone'}, () => {
  test('reads where a note sent after Feedback closed is on GitHub once Feedback opens again', async ({page}) => {
    const {feedback, answer} = await aNoteSendingWhileGitHubHoldsIt(page, 'The sort menu hides behind the header.');
    await feedback.cancel.click();
    await expect(feedback.dialog).toBeHidden();
    await answer();

    await feedback.open.click();

    await expect(feedback.noteOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
  });

  test('reads where a note sent before Back is on GitHub once Feedback opens again', async ({page}) => {
    const answer = await githubHoldingItsAnswer(page);
    const feedback = feedbackOn(page);
    await page.goto('demos/accordions/');
    await siteFrame(page).hydrated();
    await demosPage(page).tab('Next tab: Z-index').click();
    await expect(page).toHaveURL(/\/demos\/z-index\/$/);
    await feedback.open.click();
    await feedback.words.pressSequentially('The sort menu hides behind the header.');
    await feedback.send.click();
    await expect(feedback.status).toHaveText('Sending the note to GitHub.');
    await page.goBack();
    await expect(page).toHaveURL(/\/demos\/accordions\/$/);
    await expect(feedback.dialog).toBeHidden();
    await answer();

    await feedback.open.click();

    await expect(feedback.noteOnGitHub).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/9');
  });
});

test('on a desk, Send is as wide while a note is sending as it was before', {tag: '@desktop'}, async ({page}) => {
  const answer = await githubHoldingItsAnswer(page);
  const feedback = feedbackOn(page);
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

test('words added while a note is sending stay once GitHub has it', async ({page}) => {
  const {feedback, answer} = await aNoteSendingWhileGitHubHoldsIt(page, 'The sort menu hides.');
  await feedback.words.pressSequentially(' It also flickers.');

  await answer();

  await expect(feedback.noteOnGitHub).toBeVisible();
  await expect(feedback.words).toHaveValue('The sort menu hides. It also flickers.');
});

test('a way to reach added while a note is sending stays, and the sent words leave the field, once GitHub has it', async ({page}) => {
  const {feedback, answer} = await aNoteSendingWhileGitHubHoldsIt(page, 'The sort menu hides.');
  await feedback.reach.pressSequentially('reader@example.test');

  await answer();

  await expect(feedback.noteOnGitHub).toBeVisible();
  await expect(feedback.words).toHaveValue('');
  await expect(feedback.reach).toHaveValue('reader@example.test');
});

test('a note GitHub refuses stays in the open dialog, and it says so', async ({page}) => {
  await github.answers(page, {refuse: 'Bad credentials'});
  const feedback = feedbackOn(page);
  await page.goto('demos/accordions/');
  await feedback.open.click();
  await feedback.words.pressSequentially('A step does not build.');

  await feedback.send.click();

  await expect(feedback.status).toHaveText('GitHub turned the request away. Your words are still here.');
  await expect(feedback.dialog).toBeVisible();
  await expect(feedback.words).toHaveValue('A step does not build.');
});

test('a second note GitHub refuses leaves no link to the first, and Cancel still reads Cancel', async ({page}) => {
  const feedback = await aNoteGitHubHas(page);
  await github.answers(page, {refuse: 'Bad credentials'});
  await feedback.words.pressSequentially('It also flickers.');

  await feedback.send.click();

  await expect(feedback.status).toHaveText('GitHub turned the request away. Your words are still here.');
  await expect(feedback.cancel).toBeVisible();
  await expect(feedback.notesOnGitHub).toHaveCount(0);
});

test('the first line links to the page’s own thread', async ({page}) => {
  const feedback = feedbackOn(page);
  await page.goto('demos/accordions/');

  await feedback.open.click();

  await expect(feedback.thread).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions/4');
});

test('a page with no thread yet links its first line to the Discussions page', async ({page}) => {
  const feedback = feedbackOn(page);
  await page.goto('record/');
  const searched = page.waitForResponse('**/feedback-graphql');

  await feedback.open.click();

  await searched;
  await expect(feedback.thread).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions');
});

test.describe('a reader on a phone upright or sideways, an upright iPad or a desk', {
  tag: '@iPhone'
}, () => {
  test('opens Feedback onto its field, with Send shown', async ({page}) => {
    await github.answers(page);
    const feedback = feedbackOn(page);
    await page.goto('demos/accordions/');

    await feedback.open.click();

    await expect(feedback.words).toBeFocused();
    await expect(feedback.send).toBeVisible();
  });
});
