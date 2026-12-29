import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {PileExhibit} from '@pages/Demos/ZIndexDemo/PileExhibit';
import {stackingPile} from '@pages/Demos/ZIndexDemo/__test_support';

describe('the steps of the tab’s pile', () => {
  test('should be on the step a copied address names', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    expect(await stackingPile.step('4 · Z-index')).toBeChecked();
  });

  test('should go back to the step before on Back', async () => {
    render(<TestApp cameFrom="/" at="/?demos-pile=overlap"><PileExhibit/></TestApp>);
    await stackingPile.stepsTo('4 · Z-index');

    await appAddress.back();

    await waitFor(async () => expect(await stackingPile.step('3 · Overlap')).toBeChecked());
  });

  test('should take the raised card out of the address when the reader steps back to inline', async () => {
    render(<TestApp at="/?demos-pile=z-index&demos-raised=first"><PileExhibit/></TestApp>);

    await stackingPile.stepsTo('2 · Inline');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=inline$/));
  });

  test('should take the raised card out of the address when the reader steps back to the overlap', async () => {
    render(<TestApp at="/?demos-pile=z-index&demos-raised=first"><PileExhibit/></TestApp>);

    await stackingPile.stepsTo('3 · Overlap');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap$/));
  });
});

describe('the lines of the tab’s pile', () => {
  test('should each move at every step', async () => {
    render(<TestApp at="/"><PileExhibit/></TestApp>);

    const off = [
      ...await stackingPile.arrowsOffAt('1 · Block'),
      ...await stackingPile.arrowsOffAt('2 · Inline'),
      ...await stackingPile.arrowsOffAt('3 · Overlap'),
      ...await stackingPile.arrowsOffAt('4 · Z-index')
    ];

    expect(off).toEqual([]);
  });

  test('should ask the reader to watch where a card sits while the boxes go down the page', async () => {
    render(<TestApp at="/"><PileExhibit/></TestApp>);

    expect(await stackingPile.hint()).toBe('Move a line up or down and watch where its card sits.');
  });

  test('should ask the reader to watch where a card sits while the boxes go along a line', async () => {
    render(<TestApp at="/?demos-pile=inline"><PileExhibit/></TestApp>);

    expect(await stackingPile.hint()).toBe('Move a line up or down and watch where its card sits.');
  });

  test('should ask the reader to watch the pile once the cards overlap', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    expect(await stackingPile.hint()).toBe('Move a line up or down and watch the pile.');
  });

  test('should ask the reader to watch the pile at the z-index step', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    expect(await stackingPile.hint()).toBe('Move a line up or down and watch the pile.');
  });

  test('should say where a moved line landed, and that the line now last is on top', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await stackingPile.movesTheLineOf('Third', 'up');

    expect(await stackingPile.verdict()).toBe('Third’s line is now second of three. Second is on top. It comes last in the code.');
    expect(await stackingPile.cardsDrawn()).toEqual(['First', 'Third', 'Second']);
  });

  test('should say which card is at the top once a line moves at the block step', async () => {
    render(<TestApp at="/"><PileExhibit/></TestApp>);

    await stackingPile.movesTheLineOf('First', 'down');

    expect(await stackingPile.verdict()).toBe('First’s line is now second of three. Second is at the top and Third is at the bottom.');
  });

  test('should leave the raised card on top when its line moves down', async () => {
    render(<TestApp at="/?demos-pile=z-index&demos-raised=first"><PileExhibit/></TestApp>);

    await stackingPile.movesTheLineOf('First', 'down');

    expect(await stackingPile.verdict())
      .toBe('First’s line is now second of three. First is on top. Its z-index outranks the order in the code.');
    expect(await stackingPile.cardsDrawn()).toEqual(['Second', 'First', 'Third']);
  });

  test('should keep the focus on a line moved to the top by keyboard, on its way back down', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await stackingPile.movesByKeyboard('Second', 'up');

    expect(await stackingPile.arrow('Second', 'down')).toHaveFocus();
  });

  test('should keep the focus on a line moved to the bottom by keyboard, on its way back up', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await stackingPile.movesByKeyboard('Second', 'down');

    expect(await stackingPile.arrow('Second', 'up')).toHaveFocus();
  });

  test('should not move before the page’s script runs', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PageBuiltAheadOfTime><PileExhibit/></PageBuiltAheadOfTime></TestApp>);

    expect(await stackingPile.arrow('Third', 'up')).toBeDisabled();
  });

  test('should move once the page’s script runs', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PageBuiltAheadOfTime><PileExhibit/></PageBuiltAheadOfTime></TestApp>);
    await pageAheadOfTime.isTakenOver();

    await stackingPile.movesTheLineOf('Third', 'up');

    expect(await stackingPile.verdict()).toMatch(/Second is on top\./);
    expect(await stackingPile.cardsDrawn()).toEqual(['First', 'Third', 'Second']);
  });

  test('should go back to where they were on Back, and no longer say where one landed', async () => {
    render(<TestApp cameFrom="/" at="/?demos-pile=overlap"><PileExhibit/></TestApp>);
    await stackingPile.movesTheLineOf('Third', 'up');

    await appAddress.back();

    await waitFor(async () => expect(await stackingPile.verdict()).toBe('Third is on top. It comes last in the code.'));
  });

  test('should open from a copied address in the order it names, without saying where a line landed', async () => {
    render(<TestApp at="/?demos-pile=overlap&demos-lines=first,third,second"><PileExhibit/></TestApp>);

    expect(await stackingPile.verdict()).toBe('Second is on top. It comes last in the code.');
    expect(await stackingPile.cardsDrawn()).toEqual(['First', 'Third', 'Second']);
  });

  test('should write the order they are moved into to the address', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await stackingPile.movesTheLineOf('Third', 'up');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap&demos-lines=first,third,second$/));
  });
});

describe('a card given a z-index in the tab’s pile', () => {
  test('should come to the top, and the page say why', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    await stackingPile.givesAZIndexByKeyboardTo('Second');

    expect(await stackingPile.verdict()).toBe('Second is on top. Its z-index outranks the order in the code.');
  });

  test('should stay on top when its line is already last, its z-index and its place agreeing', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    await stackingPile.givesAZIndexTo('Third');

    expect(await stackingPile.verdict()).toBe('Third is on top. Its z-index and its place in the code agree.');
  });

  test('should agree with its place in the code once its line has moved to the bottom', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);
    await stackingPile.movesTheLineOf('First', 'down');
    await stackingPile.movesTheLineOf('First', 'down');

    await stackingPile.givesAZIndexTo('First');

    expect(await stackingPile.verdict()).toBe('First is on top. Its z-index and its place in the code agree.');
  });

  test('should end what the page said about a moved line', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);
    await stackingPile.movesTheLineOf('Third', 'up');

    await stackingPile.givesAZIndexTo('First');

    expect(await stackingPile.verdict()).toBe('First is on top. Its z-index outranks the order in the code.');
  });

  test('should leave the last card in the code on top once its z-index is taken away', async () => {
    render(<TestApp at="/?demos-raised=first"><PileExhibit/></TestApp>);

    await stackingPile.givesAZIndexTo('None');

    expect(await stackingPile.verdict()).toBe('Third is on top. It comes last in the code.');
  });
});
