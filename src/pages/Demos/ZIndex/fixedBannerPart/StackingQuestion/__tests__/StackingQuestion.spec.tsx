import {render} from '@testing-library/react';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {stackingQuestion} from '@pages/Demos/ZIndex/fixedBannerPart/StackingQuestion/__test_support/stackingQuestion';

const fixedBanner = 'z-index/why-a-fixed-banner-still-loses';

describe('which card is on top, in why a fixed banner still loses', () => {
  test('should keep its answer closed until the reader asks', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await stackingQuestion.answer()).not.toBeVisible();
  });

  test('should show its answer to a reader who asks', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    await stackingQuestion.revealsTheAnswer();

    expect(await stackingQuestion.answer()).toBeVisible();
  });

  test('should read the question, then the answer, then the drawing, once the reader asks', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    await stackingQuestion.revealsTheAnswer();

    expect(outOfReadingOrder([
      await stackingQuestion.wording(), await stackingQuestion.answer(), await stackingQuestion.drawing()
    ])).toEqual([]);
  });
});
