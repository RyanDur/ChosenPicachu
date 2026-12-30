import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {homePage} from '@pages/Home/__test_support/homePage';
import {readingOrder} from '@__test_support/readingOrder';

describe('the home page', () => {
  beforeEach(async () => {
    render(<TestApp at={Paths.home}/>);
    await homePage.arrived();
  });

  test('should come to its first paragraph before the drawing', () => {
    expect(readingOrder.breaks([homePage.firstParagraph(), homePage.drawing()])).toEqual([]);
  });

  test('should come to the page introductions after its words, and its words after the drawing', () => {
    expect(readingOrder.breaks([
      homePage.firstParagraph(),
      homePage.drawing(),
      homePage.lastWordsParagraph(),
      homePage.firstIntroductionHeading()
    ])).toEqual([]);
  });

  test('should link only the book the opener names and the page each introduction is for', () => {
    expect(homePage.pageLinks()).toEqual([
      ['Resilient Web Design', 'https://resilientwebdesign.com/'],
      ['Read the Record', Paths.record],
      ['Read the Practice', Paths.practice],
      ['Open the Demos', Paths.demos]
    ]);
  });

  test('should open the Record from its introduction', async () => {
    await homePage.followPageLink('Read the Record');

    expect(appAddress.shown()).toBe(Paths.record);
  });

  test('should open Practice from its introduction', async () => {
    await homePage.followPageLink('Read the Practice');

    expect(appAddress.shown()).toContain(Paths.practice);
  });

  test('should open the Demos from its introduction', async () => {
    await homePage.followPageLink('Open the Demos');

    expect(appAddress.shown()).toContain(Paths.demos);
  });

  test('should show a figure named by its caption', () => {
    expect(homePage.drawing()).toBeVisible();
  });

  test('should keep the drawing’s lettering from a screen reader', () => {
    expect(homePage.letteringHeard(['structure', '.rail', 'toggle', 'rows.sort(by(column))'])).toEqual([]);
  });
});

describe('the home page, with the reader’s choices in its address', () => {
  test('should keep the reader’s choices on each introduction’s link', async () => {
    render(<TestApp at={`${Paths.home}?demos-world=vanilla`}/>);
    await homePage.arrived();

    expect(homePage.pageLinks().slice(1)).toEqual([
      ['Read the Record', `${Paths.record}?demos-world=vanilla`],
      ['Read the Practice', `${Paths.practice}?demos-world=vanilla`],
      ['Open the Demos', `${Paths.demos}?demos-world=vanilla`]
    ]);
  });
});
