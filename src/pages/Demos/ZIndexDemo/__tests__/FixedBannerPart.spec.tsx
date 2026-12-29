import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, demoTabs, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {stackingQuestion, zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const fixedBanner = 'z-index/why-a-fixed-banner-still-loses';
const title = 'Why a fixed banner still loses';

describe('why a fixed banner still loses, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 5 of 8');
  });

  test('should link why 9999 still loses, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses', '?demos-raised=second'));
  });

  test('should link what else forms a stacking context, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'What else forms a stacking context'))
      .toHaveAttribute('href', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second'));
  });

  test('should link stacking context, at its first use, to the tab’s page, which defines it', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'stacking context')).toHaveAttribute('href', `${Paths.demos}z-index/`);
  });

  test('should ask which card is on top', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await explanation.part('Which card is on top?')).toBeInTheDocument();
  });

  test('should title which card is on top as a section of the part, a level below the part’s title', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(explanation.sectionTitles(await explanation.part(title))).toContain('Which card is on top?');
  });

  test('should lead back to part four’s page and on to part six’s page, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 4. What else forms a stacking context', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second')],
      ['Next: 6. Why the popover wins', demosAt('z-index/why-the-popover-wins', '?demos-raised=second')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });

  test('should link the list it compares itself with to that list’s page, with the raised card carried', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-raised=second')}/>);

    const part = await explanation.part(title);
    const run = explanation.saying(part, /^The banner in the exhibit meets what the list in/);

    expect(explanation.linkNamed(run, 'What else forms a stacking context')).toHaveAttribute('href', demosAt('z-index/what-else-forms-a-stacking-context', '?demos-raised=second'));
  });
});

describe('which card is on top, in why a fixed banner still loses', () => {
  test('should keep its answer closed until the reader asks', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await stackingQuestion.answer()).not.toBeVisible();
  });

  test('should show its answer to a reader who asks', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    await stackingQuestion.asks();

    expect(await stackingQuestion.answer()).toBeVisible();
  });

  test('should read the question, then the answer, then the drawing, once the reader asks', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    await stackingQuestion.asks();

    expect(outOfReadingOrder([
      await stackingQuestion.question(), await stackingQuestion.answer(), await stackingQuestion.drawing()
    ])).toEqual([]);
  });
});

describe('why a fixed banner still loses, on the tab', () => {
  test('should link its title to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);

    const listing = partsIndex.entryOf(await partsIndex.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(fixedBanner, '?demos-raised=second'));
  });
});
