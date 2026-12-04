import {render, screen, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses, tradeHistoryUnreachable} from '@__test_support/server';
import {demosAt} from '@pages/Demos/__test_support';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {stillTable} from '../Builds/__test_support/still-table';
import {storyBuilt} from '../__test_support';

const theStillTablesPage = demosAt('tables/the-still-table', '?demos-world=react');
const refusal = 'The market didn’t answer. Reload to try again.';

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

    expect(await screen.findByText(refusal)).toBeVisible();
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('says under the table that the market didn’t answer when it can’t be reached', async () => {
    tradeHistoryUnreachable();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await screen.findByText(refusal)).toBeVisible();
  });
});

describe('the story part 4 builds', () => {
  test('opens on the story, with the trader’s words', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.story()).toEqual([
      'The story this part builds',
      'The trader can read the market in a table',
      'so that the measures they compare for each lookback, the period they look back over, are in one place.',
      'The trader said: “always comparing the same few things”'
    ]);
  });

  test('names the story as a heading, so a screen reader moving by headings reaches it', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.storyHeading()).toBe('The trader can read the market in a table');
  });

  test('says how we will know it is done in three examples, each a given, a when and a then', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.howWeWillKnow()).toEqual([
      'How we will know it is done',
      'Before we build, we ask the trader how we will know this story is done, and write down a few examples we can '
        + 'check.',
      'Given the trader opens the page',
      'When the table shows',
      'Then each measure has a column and each period has a row, with a name on both.',
      'Given a number in the table becomes longer',
      'When the table shows it',
      'Then no column changes its width.',
      'Given the trader uses a screen reader',
      'When they move to a number',
      'Then they hear its period and its measure with it.'
    ]);
  });

  test('ends on what we put in front of the trader and what we ask them', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.whatWePutInFrontOfTheTrader()).toEqual([
      'What we put in front of the trader',
      'A table with their periods and their measures, holding numbers that do not move yet. We go through the three '
        + 'examples with them. We also ask two things the sketch left open: whether these are the measures they compare, '
        + 'and whether these are the periods they look back over. What they say confirms this story or changes it '
        + 'before we build the next.'
    ]);
  });

  test('puts the story and its examples before the table, and what we put in front of the trader after it', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={theStillTablesPage}/>);

    expect(await storyBuilt.inOrderAround('The table, standing still')).toEqual([
      'The story this part builds',
      'How we will know it is done',
      'The table, standing still',
      'What we put in front of the trader'
    ]);
  });
});
