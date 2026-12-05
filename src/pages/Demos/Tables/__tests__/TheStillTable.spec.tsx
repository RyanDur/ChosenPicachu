import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {heldClock} from '@__test_support/heldClock';
import {appAddress} from '@__test_support/address';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses, tradeHistoryUnreachable} from '@__test_support/server';
import {demosAt} from '@pages/Demos/__test_support';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {stillTable} from '../Builds/__test_support/still-table';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {numbersChoice, stillFrame, storyBuilt, tablesTab, widthsChoice} from '../__test_support';

const theStillTablesPage = demosAt('tables/the-still-table', '?demos-world=react');
const theCssOf = async (): Promise<HTMLElement> => listings.headed(await tablesTab.region('The table, standing still'),
  'CSS · under each piece, what it means and when it changes');
const notesOpening = (listing: HTMLElement): string[] => listings.steps(listing).map(([note]) => note);

describe('the still table on its part', () => {
  test('shows a dash for every number, and says it is busy, until the market answers', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    const table = await stillTable.found();

    expect(table).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('fills its numbers from the market’s recent trades', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    render(<TestApp at={theStillTablesPage}/>);

    await waitFor(() => expect(stillTable.numberAt('this hour', 'trades')).toBe('4'));
    expect(stillTable.numbersOf('this hour')).toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']);
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('says under the table that the market didn’t answer when it refuses', async () => {
    tradeHistoryRefuses();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await stillTable.refusal()).toBeVisible();
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('says under the table that the market didn’t answer when it can’t be reached', async () => {
    tradeHistoryUnreachable();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await stillTable.refusal()).toBeVisible();
  });
});

describe('the columns’ widths', () => {
  test('opens on the columns sized by what is in them', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await widthsChoice.chosen()).toHaveAccessibleName('sized by what is in them');
  });

  test('keeps the reader’s choice of the widths in the address', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await widthsChoice.choose('dealt by the style sheet');

    expect(await appAddress.movedOnFrom(theStillTablesPage))
      .toBe(demosAt('tables/the-still-table', '?demos-world=react&demos-widths=dealt'));
  });

  test('says, sized by what is in them, that the columns are as wide as their numbers and move', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await widthsChoice.whatTheColumnsDid())
      .toHaveTextContent('The columns are as wide as their numbers, and each new set of numbers moves them.');
  });

  test('tells, sized by what is in them, where a trader would find the vwap column and what to try', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await widthsChoice.lineStarting(/^A trader reading the vwap column/))
      .toHaveTextContent('A trader reading the vwap column would find it in a new place after each change. '
        + 'Choose “dealt by the style sheet” and press the button again.');
  });

  test('shows, sized by what is in them, one piece of CSS whose note says it is not the site’s code', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(notesOpening(await theCssOf())).toEqual(['This is not the site’s code']);
  });

  test('shows, dealt by the style sheet, the site’s own CSS', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await widthsChoice.choose('dealt by the style sheet');

    expect(notesOpening(await theCssOf())).not.toContain('This is not the site’s code');
  });

  test('says, dealt by the style sheet, that the columns hold still', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await widthsChoice.choose('dealt by the style sheet');

    expect(await widthsChoice.whatTheColumnsDid())
      .toHaveTextContent('The columns hold still. The numbers change inside them.');
  });

  test('tells, dealt by the style sheet, that a long number is cut short until a later part', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await widthsChoice.choose('dealt by the style sheet');

    expect(await widthsChoice.lineStarting(/^A number longer than its column/))
      .toHaveTextContent('A number longer than its column is cut short, as the trader told us. '
        + 'Part 9 lets them widen the column.');
  });
});

describe('the numbers', () => {
  test('says the table shows the market’s numbers until the reader asks for others', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    expect(await numbersChoice.shown()).toBe('the market’s numbers');
  });

  test('says set 1 of 3 at the first press of “show other numbers”', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await numbersChoice.showOtherNumbers();

    await waitFor(async () => expect(await numbersChoice.shown()).toBe('set 1 of 3'));
  });

  test('fills the table from the first set at the first press', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    render(<TestApp at={theStillTablesPage}/>);
    await waitFor(() => expect(stillTable.numberAt('this hour', 'trades')).toBe('4'));

    await numbersChoice.showOtherNumbers();

    await waitFor(() => expect(stillTable.numbersOf('this hour'))
      .toEqual(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']));
  });

  test('keeps the set pressed in the address', async () => {
    render(<TestApp at={theStillTablesPage}/>);

    await numbersChoice.showOtherNumbers();

    expect(await appAddress.movedOnFrom(theStillTablesPage))
      .toBe(demosAt('tables/the-still-table', '?demos-world=react&demos-numbers=set-1'));
  });

  test('goes round from set 3 of 3 to set 1', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react&demos-numbers=set-3')}/>);

    await numbersChoice.showOtherNumbers();

    await waitFor(async () => expect(await numbersChoice.shown()).toBe('set 1 of 3'));
  });
});

describe('the frame in Vanilla', () => {
  test('keeps the table it drew in place of the frame until the frame says it has applied the reader’s choices',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla&demos-numbers=set-2')}/>);
      const frame = await stillFrame.found();
      expect(frame).toBeInTheDocument();
      const heard = stillFrame.choicesHeardBy(frame);
      await waitFor(() => expect(heard).toHaveLength(1));

      expect(stillTable.inThePage()).toBeInTheDocument();
    });

  test('shows the frame in place of the table it drew once the frame says it has applied the reader’s choices',
    async () => {
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla&demos-numbers=set-2')}/>);
      const frame = await stillFrame.found();
      expect(frame).toBeInTheDocument();
      const heard = stillFrame.choicesHeardBy(frame);
      await waitFor(() => expect(heard).toHaveLength(1));

      stillFrame.saysItApplied(frame);

      await waitFor(() => expect(stillTable.inThePage()).not.toBeInTheDocument());
    });

  test('shows the frame in place of the table it drew a second after it loads, though the frame never says it has applied the reader’s choices',
    async () => {
      heldClock.hold();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla&demos-numbers=set-2')}/>);
      const frame = await stillFrame.found();
      expect(frame).toBeInTheDocument();
      const heard = stillFrame.choicesHeardBy(frame);
      await waitFor(() => expect(heard).toHaveLength(1));

      await heldClock.moves(1000);

      await waitFor(() => expect(stillTable.inThePage()).not.toBeInTheDocument());
    });

  test('shows the frame in place of the table it drew a second after its document is built again, though the frame never says it has applied the reader’s choices',
    async () => {
      heldClock.hold();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla&demos-numbers=set-2')}/>);
      const frame = await stillFrame.found();
      expect(frame).toBeInTheDocument();
      const heard = stillFrame.choicesHeardBy(frame);
      await waitFor(() => expect(heard).toHaveLength(1));
      await heldClock.moves(1000);
      await waitFor(() => expect(stillTable.inThePage()).not.toBeInTheDocument());
      stillFrame.rebuilt(frame);
      await waitFor(() => expect(heard).toHaveLength(2));

      await heldClock.moves(1000);

      await waitFor(() => expect(stillTable.inThePage()).not.toBeInTheDocument());
    });

  test('tells its frame the reader’s choices again when the frame’s document is built again', async () => {
    render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=vanilla&demos-numbers=set-2')}/>);
    const frame = await stillFrame.found();
    expect(frame).toBeInTheDocument();
    const heard = stillFrame.choicesHeardBy(frame);
    await waitFor(() => expect(heard).toHaveLength(1));

    stillFrame.rebuilt(frame);

    await waitFor(() => expect(heard).toEqual([
      {widths: 'sized', numbers: 'set-2'},
      {widths: 'sized', numbers: 'set-2'}
    ]));
  });
});

describe('the story part 4 builds', () => {
  const theStory = 'The trader can read the market in a table';

  test('opens the part on the story, before anything else under the part’s head', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.firstUnderThePartHead('Read the market in a table')).toBe(theStory);
  });

  test('names the card by the story as its heading, with the trader’s words', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.card(theStory)).toEqual([
      'The story this part builds',
      'The trader can read the market in a table',
      'so that the measures they compare for each lookback, the period they look back over, are in one place.',
      'The trader said: “always comparing the same few things”'
    ]);
  });

  test('says how we will know it is done before it gives the examples', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.howWeWillKnow()).toEqual([
      'How we will know it is done',
      'Before we build, we ask the trader how we will know this story is done, and write down a few examples we can '
        + 'check.',
      'the examples'
    ]);
  });

  test('links its examples to the z-index part that teaches a story’s confirmation', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    await storyBuilt.followFromTheExamples('examples');

    expect(await appAddress.movedOnFrom(theStillTablesPage)).toBe(demosAt('z-index/lets-build-this-feature', '?demos-world=react'));
  });

  test('writes three examples, each a given, a when and a then', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.examples()).toEqual([
      ['Given', 'When', 'Then'],
      ['Given', 'When', 'Then'],
      ['Given', 'When', 'Then']
    ]);
  });

  test('ends on what we put in front of the trader, and what their answer decides', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.whatWePutInFrontOfTheTrader()).toEqual([
      'What we put in front of the trader',
      expect.stringMatching(/ What they say confirms this story or changes it before we build the next\.$/)
    ]);
  });

  test('puts the story and its examples before the table, and what we put in front of the trader after it', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.inOrderAround('The table, standing still', theStory)).toEqual([
      theStory,
      'How we will know it is done',
      'The table, standing still',
      'What we put in front of the trader'
    ]);
  });
});
