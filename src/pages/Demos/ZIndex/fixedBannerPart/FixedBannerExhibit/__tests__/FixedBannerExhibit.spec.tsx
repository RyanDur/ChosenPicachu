import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {fixedBannerExhibit} from '@pages/Demos/ZIndex/fixedBannerPart/FixedBannerExhibit/__test_support/fixedBannerExhibit';

const fixedBanner = 'z-index/why-a-fixed-banner-still-loses';
const dismissal = 'Dismiss the banner';

describe('the banner exhibit, in why a fixed banner still loses', () => {
  test('should mark the CSS once a bigger number arrives, where nothing was marked before', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);
    expect(await fixedBannerExhibit.marksInCss()).toHaveLength(0);

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    expect(await fixedBannerExhibit.marksInCss()).not.toHaveLength(0);
  });

  test('should mark another part of the HTML once a bigger number arrives', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);
    const before = await fixedBannerExhibit.markedWordsInHtml();

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    const after = await fixedBannerExhibit.markedWordsInHtml();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(before);
  });

  test('should say, with the banner written in a card, that card two is drawn over it', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await fixedBannerExhibit.browserStatus()).toHaveTextContent(/^Card two is drawn over the banner\.$/);
  });

  test('should say, with the banner moved to the page, that it is drawn over card two and its dismiss button is the last stop', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.browserStatus()).toHaveTextContent(
      /^The banner is drawn over card two, and its dismiss button is now the last stop for the Tab key\.$/);
  });

  test('an exhibit saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?banner=moved-to-the-page')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner=moved-to-the-page$/));
    expect(await fixedBannerExhibit.browserStatus()).toHaveTextContent(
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

    expect(await fixedBannerExhibit.browserStatus()).toHaveTextContent(/^The help button is drawn over the banner’s end\.$/);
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
    const pageWords = (await fixedBannerExhibit.commonUse()).textContent;

    await fixedBannerExhibit.stepTo('3 · A bigger number arrives');

    expect(await fixedBannerExhibit.commonUse()).not.toHaveTextContent(pageWords ?? '');
  });

  test('should say somewhere else we meet the banner once it moves to the page', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);
    const cardWords = (await fixedBannerExhibit.commonUse()).textContent;

    await fixedBannerExhibit.stepTo('2 · Moved to the page');

    expect(await fixedBannerExhibit.commonUse()).not.toHaveTextContent(cardWords ?? '');
  });

  test('should open the banner exhibit on the step a copied address names', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.step('2 · Moved to the page')).toBeChecked();
  });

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
    expect(await fixedBannerExhibit.helpIfAny()).toBeVisible();

    await fixedBannerExhibit.stepTo('2 · Moved to the page');

    expect(await fixedBannerExhibit.helpIfAny()).not.toBeInTheDocument();
  });

  test('should let Tab reach the banner’s dismiss button between Raise a banner and Open while the banner is written in card one', async () => {
    render(<TestApp at={demosAt(fixedBanner)}/>);

    expect(await fixedBannerExhibit.tabsFromLittlePage(3)).toEqual(['Raise a banner', dismissal, 'Open']);
    expect(await fixedBannerExhibit.buttonsOnLittlePage()).toEqual(['Raise a banner', dismissal, 'Open']);
  });

  test('should let Tab reach the banner’s dismiss button last once the banner is moved to the page', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=moved-to-the-page')}/>);

    expect(await fixedBannerExhibit.tabsFromLittlePage(3)).toEqual(['Raise a banner', 'Open', dismissal]);
  });

  test('should let Tab reach the help button after the banner’s dismiss button once a bigger number arrives', async () => {
    render(<TestApp at={demosAt(fixedBanner, '?demos-banner=a-bigger-number-arrives')}/>);

    expect(await fixedBannerExhibit.tabsFromLittlePage(4)).toEqual(['Raise a banner', 'Open', dismissal, 'Help · 10000']);
  });
});
