import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {Paths} from '@navigation';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, demoTabs, pageFoot, partsIndex} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {fixedBannerExhibit, stackingQuestion, zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const fixedBanner = 'z-index/why-a-fixed-banner-still-loses';
const title = 'Why a fixed banner still loses';
const dismissal = 'Dismiss the banner';

describe('why a fixed banner still loses, on its own page', () => {
  test('should mark the CSS once a bigger number arrives, where nothing was marked before', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);
    expect(await fixedBannerExhibit.marksInTheCss()).toHaveLength(0);

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    expect(await fixedBannerExhibit.marksInTheCss()).not.toHaveLength(0);
  });

  test('should mark another part of the HTML once a bigger number arrives', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);
    const before = await fixedBannerExhibit.markedWordsInTheHtml();

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    const after = await fixedBannerExhibit.markedWordsInTheHtml();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(before);
  });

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

  test('should say, with the banner written in a card, that card two is drawn over it', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await fixedBannerExhibit.verdict()).toHaveTextContent(/^Card two is drawn over the banner\.$/);
  });

  test('should say, with the banner moved to the page, that it is drawn over card two and its dismiss button is the last stop', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.verdict()).toHaveTextContent(
      /^The banner is drawn over card two, and its dismiss button is now the last stop for the Tab key\.$/);
  });

  test('an exhibit saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?banner=moved-to-the-page')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner=moved-to-the-page$/));
    expect(await fixedBannerExhibit.verdict()).toHaveTextContent(
      /^The banner is drawn over card two, and its dismiss button is now the last stop for the Tab key\.$/);
  });

  test('should say, with the banner written in a card, that it is compared with what else is inside card one', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await fixedBannerExhibit.line('Compared with:')).toHaveTextContent(
      /^Compared with: what else is inside card one\. Card one, as one box, is then compared with card two\.$/);
  });

  test('should say, with the banner moved to the page, that it is compared with everything at the page’s level', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.line('Compared with:')).toHaveTextContent(
      /^Compared with: everything written at the page’s level, card two included\.$/);
  });

  test('should say, with the banner written in a card, that Tab reaches its dismiss button between Raise a banner and Open', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await fixedBannerExhibit.line('Tab order:')).toHaveTextContent(
      /^Tab order: Raise a banner, then the banner’s dismiss button, then Open\./);
  });

  test('should say, with the banner moved to the page, that Tab reaches its dismiss button last', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.line('Tab order:')).toHaveTextContent(
      /^Tab order: Raise a banner, then Open, then the banner’s dismiss button, last on the page\./);
  });

  test('should say, once a bigger number arrives, that the help button is drawn over the banner’s end', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=a-bigger-number-arrives')}/>);

    expect(await fixedBannerExhibit.verdict()).toHaveTextContent(/^The help button is drawn over the banner’s end\.$/);
  });

  test('should say, once a bigger number arrives, that the banner is compared with the help button too', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=a-bigger-number-arrives')}/>);

    expect(await fixedBannerExhibit.line('Compared with:')).toHaveTextContent(
      /^Compared with: everything written at the page’s level, the help button included\.$/);
  });

  test('should say, once a bigger number arrives, that Tab reaches Help after the banner’s dismiss button', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=a-bigger-number-arrives')}/>);

    expect(await fixedBannerExhibit.line('Tab order:')).toHaveTextContent(
      /^Tab order: Raise a banner, then Open, then the banner’s dismiss button, then Help\./);
  });

  test('should say somewhere else we meet the banner once a bigger number arrives', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);
    const onThePage = (await fixedBannerExhibit.whereWeMeetIt()).textContent;

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    expect(await fixedBannerExhibit.whereWeMeetIt()).not.toHaveTextContent(onThePage ?? '');
  });

  test('should say somewhere else we meet the banner once it moves to the page', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);
    const inACard = (await fixedBannerExhibit.whereWeMeetIt()).textContent;

    await fixedBannerExhibit.stepTo('2 · Moved to the page');

    expect(await fixedBannerExhibit.whereWeMeetIt()).not.toHaveTextContent(inACard ?? '');
  });

  test('should open the banner exhibit on the step a copied address names', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.step('2 · Moved to the page')).toBeChecked();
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

describe('the banner exhibit, in why a fixed banner still loses', () => {
  test('should keep the step in the address once the banner moves to the page', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    await fixedBannerExhibit.stepTo('2 · Moved to the page');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner=moved-to-the-page$/));
  });

  test('should keep the step in the address once a bigger number arrives', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner=a-bigger-number-arrives$/));
  });

  test('should take the help button away when the reader steps back from the bigger number', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=a-bigger-number-arrives')}/>);

    await fixedBannerExhibit.stepTo('2 · Moved to the page');

    expect(await fixedBannerExhibit.helpIfAny()).not.toBeInTheDocument();
  });

  test('should let Tab reach the banner’s dismiss button between Raise a banner and Open while the banner is written in card one', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await fixedBannerExhibit.tabsFromTheLittlePage(3)).toEqual(['Raise a banner', dismissal, 'Open']);
    expect(await fixedBannerExhibit.buttonsOnTheLittlePage()).toEqual(['Raise a banner', dismissal, 'Open']);
  });

  test('should let Tab reach the banner’s dismiss button last once the banner is moved to the page', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.tabsFromTheLittlePage(3)).toEqual(['Raise a banner', 'Open', dismissal]);
  });

  test('should let Tab reach the help button after the banner’s dismiss button once a bigger number arrives', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=a-bigger-number-arrives')}/>);

    expect(await fixedBannerExhibit.tabsFromTheLittlePage(4)).toEqual(['Raise a banner', 'Open', dismissal, 'Help · 10000']);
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
