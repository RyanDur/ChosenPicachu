import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {MenuInTheTopLayer} from '@pages/Demos/ZIndexDemo/MenuInTheTopLayer';
import {menuInTheTopLayer} from '@pages/Demos/ZIndexDemo/__test_support';

const popoverWins = 'z-index/why-the-popover-wins';

describe('the menu in the top layer, in why the popover wins', () => {
  test('should open with card one given z-index 9999 when a copied address says so', async () => {
    render(<TestApp at={demosAt(popoverWins, '?demos-card-one-z=9999')}/>);

    expect(await menuInTheTopLayer.raiseCardOne()).toBeChecked();
  });

  test('an exhibit saved with the old name for card one’s z-index opens with it given, and reads with the new name', async () => {
    render(<TestApp at={demosAt(popoverWins, '?card-one-z=9999')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-card-one-z=9999$/));
    expect(await menuInTheTopLayer.raiseCardOne()).toBeChecked();
  });

  test('should say card one now rises over card two, with the list above both, once the reader gives it z-index 9999', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.togglesCardOne();

    expect(await menuInTheTopLayer.whatTheListDid()).toHaveTextContent('Card one now rises over card two’s edge, and the list stays above both.');
  });

  test('should say card one’s 9999 has nothing to be compared with, since card two has no z-index, once the reader gives it z-index 9999', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.togglesCardOne();

    expect(await menuInTheTopLayer.comparedWith()).toHaveTextContent('Compared with: nothing. Card two has no z-index, so card one’s 9999 has nothing to be compared with.');
  });
});

describe('giving card one z-index 9999, in why the popover wins', () => {
  test('should wait for the page’s script', async () => {
    render(<TestApp at={demosAt(popoverWins)}>
      <PageBuiltAheadOfTime><MenuInTheTopLayer/></PageBuiltAheadOfTime>
    </TestApp>);

    expect(await menuInTheTopLayer.raiseCardOne()).toBeDisabled();
  });

  test('should take the reader’s tick once the page’s script runs', async () => {
    render(<TestApp at={demosAt(popoverWins)}>
      <PageBuiltAheadOfTime><MenuInTheTopLayer/></PageBuiltAheadOfTime>
    </TestApp>);
    await pageAheadOfTime.isTakenOver();

    await menuInTheTopLayer.togglesCardOne();

    await waitFor(async () => expect(await menuInTheTopLayer.raiseCardOne()).toBeChecked());
  });
});

describe('the marks in the menu in the top layer, in why the popover wins', () => {
  test('should mark another part of the CSS once the reader gives card one z-index 9999', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);
    const before = await menuInTheTopLayer.markedWords();

    await menuInTheTopLayer.togglesCardOne();

    const after = await menuInTheTopLayer.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(before);
  });

  test('should mark another part of the CSS once the reader takes card one’s 9999 away', async () => {
    render(<TestApp at={demosAt(popoverWins, '?demos-card-one-z=9999')}/>);
    const raised = await menuInTheTopLayer.markedWords();

    await menuInTheTopLayer.togglesCardOne();

    const after = await menuInTheTopLayer.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(raised);
  });

  test('should mark another part of the CSS once the reader places the list in the top corner', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);
    const leftAlone = await menuInTheTopLayer.markedWords();

    await menuInTheTopLayer.placesTheList('top corner');

    const after = await menuInTheTopLayer.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(leftAlone);
  });

  test('should mark another part of the CSS once the reader places the list in the bottom middle', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);
    const leftAlone = await menuInTheTopLayer.markedWords();

    await menuInTheTopLayer.placesTheList('bottom middle');

    const after = await menuInTheTopLayer.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(leftAlone);
  });

  test('should mark another part of the CSS once the reader places the list in the bottom corner', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);
    const leftAlone = await menuInTheTopLayer.markedWords();

    await menuInTheTopLayer.placesTheList('bottom corner');

    const after = await menuInTheTopLayer.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(leftAlone);
  });
});

const theAnchorComesLater =
  /To place the list against its button we need an anchor, and the steps further down this page use one\.$/;

describe('placing the list, in why the popover wins', () => {
  test('should open with the list left alone when the address names no place', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    expect(await menuInTheTopLayer.placePill('left alone')).toBeChecked();
  });

  test('should open with the list in the bottom corner when a copied address says so', async () => {
    render(<TestApp at={demosAt(popoverWins, '?demos-list-at=bottom-corner')}/>);

    expect(await menuInTheTopLayer.placePill('bottom corner')).toBeChecked();
  });

  test('an exhibit saved with the old name for where its list sits opens with it there, and reads with the new name', async () => {
    render(<TestApp at={demosAt(popoverWins, '?list-at=bottom-corner')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-list-at=bottom-corner$/));
    expect(await menuInTheTopLayer.placePill('bottom corner')).toBeChecked();
  });

  test('should say the list is in the top corner and card one rises, with both in a copied address', async () => {
    render(<TestApp at={demosAt(popoverWins, '?demos-card-one-z=9999&demos-list-at=top-corner')}/>);

    expect(await menuInTheTopLayer.whatTheListDid()).toHaveTextContent('The list opens in the window’s top right ' +
      'corner, over the page. Card one now rises over card two’s edge, and the list stays above both.');
  });

  test('should say the list opens in the window’s top right corner once the reader places it there', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('top corner');

    expect(await menuInTheTopLayer.whatTheListDid())
      .toHaveTextContent('The list opens in the window’s top right corner, over the page.');
  });

  test('should say the list opens at the bottom of the window once the reader places it in the bottom middle', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('bottom middle');

    expect(await menuInTheTopLayer.whatTheListDid())
      .toHaveTextContent('The list opens at the bottom of the window, centered from side to side.');
  });

  test('should say the list opens in the window’s bottom left corner once the reader places it there', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('bottom corner');

    expect(await menuInTheTopLayer.whatTheListDid()).toHaveTextContent('The list opens in the window’s bottom left corner.');
  });

  test('should say how inset placed the list in the top corner, and where the anchor comes', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('top corner');

    expect(await menuInTheTopLayer.paragraphOpening('inset moves the box’s edges'))
      .toHaveTextContent(theAnchorComesLater);
  });

  test('should say how the margin alone placed the list in the bottom middle, and where the anchor comes', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('bottom middle');

    expect(await menuInTheTopLayer.paragraphOpening('We leave inset alone and change only the margin.'))
      .toHaveTextContent(theAnchorComesLater);
  });

  test('should say how two edges placed the list in the bottom corner, and where the anchor comes', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('bottom corner');

    expect(await menuInTheTopLayer.paragraphOpening('We name two edges by themselves.'))
      .toHaveTextContent(theAnchorComesLater);
  });

  test('should say where we meet a list left alone', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    expect(await menuInTheTopLayer.whereWeMeetIt())
      .toHaveTextContent('Where we meet it: A notice that belongs to the whole page.');
  });

  test('should say where we meet a list in the top corner', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('top corner');

    expect(await menuInTheTopLayer.whereWeMeetIt())
      .toHaveTextContent('Where we meet it: A banner or a notice in the corner of the window.');
  });

  test('should say where we meet a list in the bottom middle', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('bottom middle');

    expect(await menuInTheTopLayer.whereWeMeetIt())
      .toHaveTextContent('Where we meet it: A toast, the short message that rises from the bottom of the window.');
  });

  test('should say where we meet a list in the bottom corner', async () => {
    render(<TestApp at={demosAt(popoverWins)}/>);

    await menuInTheTopLayer.placesTheList('bottom corner');

    expect(await menuInTheTopLayer.whereWeMeetIt())
      .toHaveTextContent('Where we meet it: A help button’s panel, or a cookie notice.');
  });

  test('should leave the list alone again once the reader chooses that after another place', async () => {
    render(<TestApp at={demosAt(popoverWins, '?demos-list-at=bottom-corner')}/>);

    await menuInTheTopLayer.placesTheList('left alone');

    expect(await menuInTheTopLayer.placePill('left alone')).toBeChecked();
    expect(await menuInTheTopLayer.whatTheListDid()).toHaveTextContent(/It sits in the middle of the window\.$/);
  });
});
