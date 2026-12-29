import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt, partsIndex} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {PaintOrderExhibit} from '@pages/Demos/ZIndexDemo/PaintOrderExhibit';
import {stackingPile, zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const partOne = 'z-index/why-third-is-on-top';

describe('part one’s stacking pile', () => {
  test('should be heard by its name alone, its kind written for the eye', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    const pile = await demoPage.findExhibit('The pile');

    expect(demoPage.kindHeardIn(pile, 'Exhibit')).toBe(false);
  });

  test('should open with no card raised', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    const raised = await stackingPile.findCardRaised();

    expect(stackingPile.card(raised, 'None')).toBeChecked();
  });

  test('should check the card chosen, and write it into the address', async () => {
    render(<TestApp at={demosAt(partOne)}/>);
    const raised = await stackingPile.findCardRaised();

    await stackingPile.raise(raised, 'Second');

    expect(stackingPile.card(raised, 'Second')).toBeChecked();
    expect(demoPage.urlSearch()).toHaveTextContent('demos-raised=second');
  });

  test('should open with the card the address names raised', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-raised=third')}/>);

    const raised = await stackingPile.findCardRaised();

    expect(stackingPile.card(raised, 'Third')).toBeChecked();
  });

  test('a pile saved with the old name for its raised card opens with it raised, and reads with the new name', async () => {
    render(<TestApp at={demosAt(partOne, '?raised=third')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-raised=third$/));
    expect(stackingPile.card(await stackingPile.findCardRaised(), 'Third')).toBeChecked();
  });

  test('should open collapsed when the address says nothing of it', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    expect(await zIndexTab.findExpand()).toBeVisible();
  });

  test('should open expanded from an address that says so', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-pile-cards=expanded')}/>);

    expect(await zIndexTab.findCollapse()).toBeVisible();
  });

  test('should write that it is expanded into the address, beside the raised card', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-raised=second')}/>);

    await zIndexTab.expandCards();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('?demos-raised=second&demos-pile-cards=expanded'));
  });

  test('should leave nothing of it in the address once collapsed again', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-raised=second&demos-pile-cards=expanded')}/>);

    await zIndexTab.collapseCards();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-raised=second$/));
  });

  test('should collapse again on Back', async () => {
    render(<TestApp cameFrom="/" at={demosAt(partOne)}/>);
    await zIndexTab.expandCards();
    await zIndexTab.findCollapse();

    await appAddress.back();

    expect(await zIndexTab.findExpand()).toBeVisible();
  });
});

describe('part one’s pile, reached from the tab', () => {
  test('should hold the card the reader raised in the tab’s pile', async () => {
    render(<TestApp at={demosAt('z-index')}/>);
    await stackingPile.stepsTo('4 · Z-index');
    await stackingPile.givesAZIndexTo('Second');

    await partsIndex.follow('Why Third is on top');

    expect(stackingPile.card(await stackingPile.findCardRaised(), 'Second')).toBeChecked();
    expect(appAddress.shown()).toBe(demosAt(partOne, '?demos-pile=z-index&demos-raised=second'));
  });

  test('should hold no raised card once the reader has stepped the tab’s pile back to the overlap', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index&demos-raised=first')}/>);
    await stackingPile.stepsTo('3 · Overlap');

    await partsIndex.follow('Why Third is on top');

    expect(stackingPile.card(await stackingPile.findCardRaised(), 'None')).toBeChecked();
    expect(appAddress.shown()).toBe(demosAt(partOne, '?demos-pile=overlap'));
  });

  test('should not spread before the page’s script runs', async () => {
    render(<TestApp at={demosAt(partOne)}><PageBuiltAheadOfTime><PaintOrderExhibit/></PageBuiltAheadOfTime></TestApp>);

    expect(await zIndexTab.findExpand()).toBeDisabled();
  });

  test('should spread on the first press once the page’s script runs', async () => {
    render(<TestApp at={demosAt(partOne)}><PageBuiltAheadOfTime><PaintOrderExhibit/></PageBuiltAheadOfTime></TestApp>);
    await pageAheadOfTime.isTakenOver();

    await zIndexTab.expandCards();

    expect(await zIndexTab.findCollapse()).toBeVisible();
  });
});

describe('the tab’s pile', () => {
  test('should say once, under both its listings, that they were written for the page while the pile flows', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(listings.readingOrder(await demoPage.findExhibit('The pile')))
      .toEqual(['a listing', 'a listing', 'Written for this page']);
  });

  test('should say its markup was written for the page, above the style sheet taken from the site, once the pile stops flowing', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index')}/>);

    expect(listings.readingOrder(await demoPage.findExhibit('The pile')))
      .toEqual(['a listing', 'Written for this page', 'a listing from the site']);
  });

  test('should show its markup and its style sheet, each found by the word that heads it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const pile = await demoPage.findExhibit('The pile');

    expect(stackingPile.markupIn(pile)).toHaveLength(1);
    expect(stackingPile.styleSheetIn(pile)).toHaveLength(1);
  });

  test('should mark no line on Block', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(stackingPile.markedIn(await demoPage.findExhibit('The pile'))).toEqual([]);
  });

  test('should mark no line on Inline', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=inline')}/>);

    expect(stackingPile.markedIn(await demoPage.findExhibit('The pile'))).toEqual([]);
  });

  test('should mark what the step adds on Overlap', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=overlap')}/>);

    expect(stackingPile.markedIn(await demoPage.findExhibit('The pile'))).not.toEqual([]);
  });

  test('should mark no line on Z-index until a card is raised', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index')}/>);

    expect(stackingPile.markedIn(await demoPage.findExhibit('The pile'))).toEqual([]);
  });

  test('should mark what a raised card adds on Z-index', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index&demos-raised=second')}/>);

    expect(stackingPile.markedIn(await demoPage.findExhibit('The pile'))).not.toEqual([]);
  });
});
