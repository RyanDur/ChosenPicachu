import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {stackingPile} from '@pages/Demos/ZIndexDemo/__test_support';

const partOne = 'z-index/why-third-is-on-top';

describe('part one’s stacking pile', () => {
  test('should be heard by its name alone, its kind written for the eye', async () => {
    render(<TestApp at={demosAt(partOne)}/>);

    const pile = await demoPage.findExhibit('The pile');

    expect(demoPage.kindHeardIn(pile, 'Exhibit')).toBe(false);
  });

  test('should show the tab’s pile with its markup and its style sheet, each found by its label, once the cards overlap', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=overlap')}/>);

    const pile = await demoPage.findExhibit('The pile');

    expect(stackingPile.markupIn(pile)).toHaveLength(1);
    expect(stackingPile.styleSheetIn(pile)).toHaveLength(1);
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
});
