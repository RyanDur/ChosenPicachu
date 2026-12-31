import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {pageTakeover} from '@__test_support/pageTakeover';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {PileExhibit} from '@pages/Demos/ZIndex/PileExhibit';
import {pileExhibit} from '@pages/Demos/ZIndex/PileExhibit/__test_support/pileExhibit';

describe('the steps of the tab’s pile', () => {
  test('should be on the step a copied address names', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    expect(await pileExhibit.step('4 · Z-index')).toBeChecked();
  });

  test('should go back to the step before on Back', async () => {
    render(<TestApp cameFrom="/" at="/?demos-pile=overlap"><PileExhibit/></TestApp>);
    await pileExhibit.stepsTo('4 · Z-index');

    await appAddress.back();

    await waitFor(async () => expect(await pileExhibit.step('3 · Overlap')).toBeChecked());
  });

  test('should take the raised card out of the address when the reader steps back to inline', async () => {
    render(<TestApp at="/?demos-pile=z-index&demos-raised=first"><PileExhibit/></TestApp>);

    await pileExhibit.stepsTo('2 · Inline');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=inline$/));
  });

  test('should take the raised card out of the address when the reader steps back to the overlap', async () => {
    render(<TestApp at="/?demos-pile=z-index&demos-raised=first"><PileExhibit/></TestApp>);

    await pileExhibit.stepsTo('3 · Overlap');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap$/));
  });
});

describe('the lines of the tab’s pile', () => {
  test('should each move at every step', async () => {
    render(<TestApp at="/"><PileExhibit/></TestApp>);

    const off = [
      ...await pileExhibit.arrowsOffAt('1 · Block'),
      ...await pileExhibit.arrowsOffAt('2 · Inline'),
      ...await pileExhibit.arrowsOffAt('3 · Overlap'),
      ...await pileExhibit.arrowsOffAt('4 · Z-index')
    ];

    expect(off).toEqual([]);
  });

  test('should ask the reader to watch where a card sits while the boxes go down the page', async () => {
    render(<TestApp at="/"><PileExhibit/></TestApp>);

    expect(await pileExhibit.hint()).toBe('Move a line up or down and watch where its card sits.');
  });

  test('should ask the reader to watch where a card sits while the boxes go along a line', async () => {
    render(<TestApp at="/?demos-pile=inline"><PileExhibit/></TestApp>);

    expect(await pileExhibit.hint()).toBe('Move a line up or down and watch where its card sits.');
  });

  test('should ask the reader to watch the pile once the cards overlap', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    expect(await pileExhibit.hint()).toBe('Move a line up or down and watch the pile.');
  });

  test('should ask the reader to watch the pile at the z-index step', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    expect(await pileExhibit.hint()).toBe('Move a line up or down and watch the pile.');
  });

  test('should say where a moved line landed, and that the line now last is on top', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await pileExhibit.movesLineOf('Third', 'up');

    expect(await pileExhibit.verdict()).toBe('Third’s line is now second of three. Second is on top. It comes last in the code.');
    expect(await pileExhibit.cardsDrawn()).toEqual(['First', 'Third', 'Second']);
  });

  test('should say which card is at the top once a line moves at the block step', async () => {
    render(<TestApp at="/"><PileExhibit/></TestApp>);

    await pileExhibit.movesLineOf('First', 'down');

    expect(await pileExhibit.verdict()).toBe('First’s line is now second of three. Second is at the top and Third is at the bottom.');
  });

  test('should leave the raised card on top when its line moves down', async () => {
    render(<TestApp at="/?demos-pile=z-index&demos-raised=first"><PileExhibit/></TestApp>);

    await pileExhibit.movesLineOf('First', 'down');

    expect(await pileExhibit.verdict())
      .toBe('First’s line is now second of three. First is on top. Its z-index outranks the order in the code.');
    expect(await pileExhibit.cardsDrawn()).toEqual(['Second', 'First', 'Third']);
  });

  test('should keep the focus on a line moved to the top by keyboard, on its way back down', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await pileExhibit.movesByKeyboard('Second', 'up');

    expect(await pileExhibit.arrow('Second', 'down')).toHaveFocus();
  });

  test('should keep the focus on a line moved to the bottom by keyboard, on its way back up', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await pileExhibit.movesByKeyboard('Second', 'down');

    expect(await pileExhibit.arrow('Second', 'up')).toHaveFocus();
  });

  test('should not move before the page’s script runs', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PrerenderedPage><PileExhibit/></PrerenderedPage></TestApp>);

    expect(await pileExhibit.arrow('Third', 'up')).toBeDisabled();
  });

  test('should move once the page’s script runs', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PrerenderedPage><PileExhibit/></PrerenderedPage></TestApp>);
    await pageTakeover.happens();

    await pileExhibit.movesLineOf('Third', 'up');

    expect(await pileExhibit.verdict()).toMatch(/Second is on top\./);
    expect(await pileExhibit.cardsDrawn()).toEqual(['First', 'Third', 'Second']);
  });

  test('should go back to where they were on Back, and no longer say where one landed', async () => {
    render(<TestApp cameFrom="/" at="/?demos-pile=overlap"><PileExhibit/></TestApp>);
    await pileExhibit.movesLineOf('Third', 'up');
    expect(await pileExhibit.verdict()).toContain('Third’s line is now second of three.');

    await appAddress.back();

    await waitFor(async () => expect(await pileExhibit.verdict()).toBe('Third is on top. It comes last in the code.'));
  });

  test('should open from a copied address in the order it names, without saying where a line landed', async () => {
    render(<TestApp at="/?demos-pile=overlap&demos-lines=first,third,second"><PileExhibit/></TestApp>);

    expect(await pileExhibit.verdict()).toBe('Second is on top. It comes last in the code.');
    expect(await pileExhibit.cardsDrawn()).toEqual(['First', 'Third', 'Second']);
  });

  test('should write the order they are moved into to the address', async () => {
    render(<TestApp at="/?demos-pile=overlap"><PileExhibit/></TestApp>);

    await pileExhibit.movesLineOf('Third', 'up');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap&demos-lines=first,third,second$/));
  });
});

describe('a card given a z-index in the tab’s pile', () => {
  test('should come to the top, and the page say why', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    await pileExhibit.givesZIndexByKeyboardTo('Second');

    expect(await pileExhibit.verdict()).toBe('Second is on top. Its z-index outranks the order in the code.');
  });

  test('should stay on top when its line is already last, its z-index and its place agreeing', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);

    await pileExhibit.givesZIndexTo('Third');

    expect(await pileExhibit.verdict()).toBe('Third is on top. Its z-index and its place in the code agree.');
  });

  test('should agree with its place in the code once its line has moved to the bottom', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);
    await pileExhibit.movesLineOf('First', 'down');
    await pileExhibit.movesLineOf('First', 'down');

    await pileExhibit.givesZIndexTo('First');

    expect(await pileExhibit.verdict()).toBe('First is on top. Its z-index and its place in the code agree.');
  });

  test('should end what the page said about a moved line', async () => {
    render(<TestApp at="/?demos-pile=z-index"><PileExhibit/></TestApp>);
    await pileExhibit.movesLineOf('Third', 'up');
    expect(await pileExhibit.verdict()).toContain('Third’s line is now second of three.');

    await pileExhibit.givesZIndexTo('First');

    expect(await pileExhibit.verdict()).toBe('First is on top. Its z-index outranks the order in the code.');
  });

  test('should leave the last card in the code on top once its z-index is taken away', async () => {
    render(<TestApp at="/?demos-raised=first"><PileExhibit/></TestApp>);

    await pileExhibit.givesZIndexTo('None');

    expect(await pileExhibit.verdict()).toBe('Third is on top. It comes last in the code.');
  });
});

describe('the tab’s pile', () => {
  test('should say once, under both its listings, that they were written for the page while the pile flows', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(listings.readingOrder(await demosPage.findExhibit('The pile')))
      .toEqual(['a listing', 'a listing', 'Written for this page']);
  });

  test('should say its markup was written for the page, above the style sheet taken from the site, once the pile stops flowing', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index')}/>);

    expect(listings.readingOrder(await demosPage.findExhibit('The pile')))
      .toEqual(['a listing', 'Written for this page', 'a listing from the site']);
  });

  test('should show its markup and its style sheet, each found by the word that heads it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const pile = await demosPage.findExhibit('The pile');

    expect(pileExhibit.markupIn(pile)).toHaveLength(1);
    expect(pileExhibit.styleSheetIn(pile)).toHaveLength(1);
  });

  test('should mark no line on Block', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(pileExhibit.markedIn(await demosPage.findExhibit('The pile'))).toEqual([]);
  });

  test('should mark no line on Inline', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=inline')}/>);

    expect(pileExhibit.markedIn(await demosPage.findExhibit('The pile'))).toEqual([]);
  });

  test('should mark what the step adds on Overlap', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=overlap')}/>);

    expect(pileExhibit.markedIn(await demosPage.findExhibit('The pile'))).not.toEqual([]);
  });

  test('should mark no line on Z-index until a card is raised', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index')}/>);

    expect(pileExhibit.markedIn(await demosPage.findExhibit('The pile'))).toEqual([]);
  });

  test('should mark what a raised card adds on Z-index', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=z-index&demos-raised=second')}/>);

    expect(pileExhibit.markedIn(await demosPage.findExhibit('The pile'))).not.toEqual([]);
  });
});

describe('the pile, on the z-index tab', () => {
  test('the pile starts on its block step', async () => {
    render(<TestApp at={demosAt('accordions')}/>);
    await demoTabs.open('Z-index');

    expect(await pileExhibit.step('1 · Block')).toBeChecked();
  });

  test('the tab’s pile saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt('z-index', '?pile=overlap')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap$/));
    expect(await pileExhibit.verdict()).toMatch(/^Third is on top\. It comes last in the code\.$/);
  });

  test('the tab’s pile saved with the old name for its lines opens with the lines in that order, and reads with the new name', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-pile=overlap&lines=third,first,second')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-pile=overlap&demos-lines=third,first,second$/));
    expect(await pileExhibit.verdict()).toMatch(/^Second is on top\. It comes last in the code\.$/);
  });
});
