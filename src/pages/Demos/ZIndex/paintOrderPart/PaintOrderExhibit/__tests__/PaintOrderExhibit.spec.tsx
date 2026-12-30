import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {PaintOrderExhibit} from '@pages/Demos/ZIndex/paintOrderPart/PaintOrderExhibit';
import {paintOrderExhibit} from '@pages/Demos/ZIndex/paintOrderPart/PaintOrderExhibit/__test_support/paintOrderExhibit';
import {pileExhibit} from '@pages/Demos/ZIndex/PileExhibit/__test_support/pileExhibit';

const partOne = 'z-index/why-third-is-on-top';

describe('part one’s stacking pile', () => {
  test('should be heard by its name alone, its kind written for the eye', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    const pile = await demosPage.findExhibit('The pile');

    expect(demosPage.kindHeardIn(pile, 'Exhibit')).toBe(false);
  });

  test('should open with no card raised', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    const raised = await paintOrderExhibit.findCardRaised();

    expect(paintOrderExhibit.card(raised, 'None')).toBeChecked();
  });

  test('should check the card chosen, and write it into the address', async () => {
    render(<TestApp at={demosAt(partOne)}/>);
    const raised = await paintOrderExhibit.findCardRaised();

    await paintOrderExhibit.raise(raised, 'Second');

    expect(paintOrderExhibit.card(raised, 'Second')).toBeChecked();
    expect(demosPage.urlSearch()).toHaveTextContent('demos-raised=second');
  });

  test('should open with the card the address names raised', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-raised=third')}/>);

    const raised = await paintOrderExhibit.findCardRaised();

    expect(paintOrderExhibit.card(raised, 'Third')).toBeChecked();
  });

  test('a pile saved with the old name for its raised card opens with it raised, and reads with the new name', async () => {
    render(<TestApp at={demosAt(partOne, '?raised=third')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-raised=third$/));
    expect(paintOrderExhibit.card(await paintOrderExhibit.findCardRaised(), 'Third')).toBeChecked();
  });

  test('should open collapsed when the address says nothing of it', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    expect(await paintOrderExhibit.findExpand()).toBeVisible();
  });

  test('should open expanded from an address that says so', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-pile-cards=expanded')}/>);

    expect(await paintOrderExhibit.findCollapse()).toBeVisible();
  });

  test('should write that it is expanded into the address, beside the raised card', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-raised=second')}/>);

    await paintOrderExhibit.expandCards();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('?demos-raised=second&demos-pile-cards=expanded'));
  });

  test('should leave nothing of it in the address once collapsed again', async () => {
    render(<TestApp at={demosAt(partOne, '?demos-raised=second&demos-pile-cards=expanded')}/>);

    await paintOrderExhibit.collapseCards();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-raised=second$/));
  });

  test('should collapse again on Back', async () => {
    render(<TestApp cameFrom="/" at={demosAt(partOne)}/>);
    await paintOrderExhibit.expandCards();
    await paintOrderExhibit.findCollapse();

    await appAddress.back();

    expect(await paintOrderExhibit.findExpand()).toBeVisible();
  });
});

describe('part one’s pile, reached from the tab', () => {
  test('should hold the card the reader raised in the tab’s pile', async () => {
    render(<TestApp at={demosAt('z-index')}/>);
    await pileExhibit.stepsTo('4 · Z-index');
    await pileExhibit.givesAZIndexTo('Second');

    await partsPanel.follow('Why Third is on top');

    expect(paintOrderExhibit.card(await paintOrderExhibit.findCardRaised(), 'Second')).toBeChecked();
    expect(appAddress.shown()).toBe(demosAt(partOne, '?demos-pile=z-index&demos-raised=second'));
  });

  test('should hold no raised card once the reader has stepped the tab’s pile back to the overlap', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index&demos-raised=first')}/>);
    await pileExhibit.stepsTo('3 · Overlap');

    await partsPanel.follow('Why Third is on top');

    expect(paintOrderExhibit.card(await paintOrderExhibit.findCardRaised(), 'None')).toBeChecked();
    expect(appAddress.shown()).toBe(demosAt(partOne, '?demos-pile=overlap'));
  });

  test('should not spread before the page’s script runs', async () => {
    render(<TestApp at={demosAt(partOne)}><PageBuiltAheadOfTime><PaintOrderExhibit/></PageBuiltAheadOfTime></TestApp>);

    expect(await paintOrderExhibit.findExpand()).toBeDisabled();
  });

  test('should spread on the first press once the page’s script runs', async () => {
    render(<TestApp at={demosAt(partOne)}><PageBuiltAheadOfTime><PaintOrderExhibit/></PageBuiltAheadOfTime></TestApp>);
    await pageAheadOfTime.isTakenOver();

    await paintOrderExhibit.expandCards();

    expect(await paintOrderExhibit.findCollapse()).toBeVisible();
  });
});

describe('the button on the pile of why Third is on top', () => {
  test('spreads the cards and offers to collapse them', async () => {
    render(<TestApp at={demosAt('z-index/why-third-is-on-top')}/>);

    await paintOrderExhibit.expandCards();

    expect(paintOrderExhibit.collapseOnOffer()).toBeInTheDocument();
    expect(paintOrderExhibit.expandOnOffer()).not.toBeInTheDocument();
  });
});
