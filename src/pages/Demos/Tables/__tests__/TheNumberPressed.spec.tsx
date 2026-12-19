import {render, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {TestApp} from '@__test_support/TestApp';
import {paragraphOpening} from '@__test_support/paragraph';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {demosAt} from '@pages/Demos/__test_support';
import {stillTable} from '../Builds/__test_support/still-table';

const search = '?demos-world=react&demos-numbers=set-1';
const thePage = demosAt('tables/the-still-table', search);
const theLink = demosAt('tables/the-still-table', `${search}&demos-pressed=five-minutes,vwap`);

const theLine = (): HTMLElement => paragraphOpening(/^A screen reader says:/);

const standing = async (at: string): Promise<void> => {
  render(<TestApp at={at}/>);
  await waitFor(() => expect(stillTable.numberAt('last 5 minutes', 'vwap')).toBe('$97,405.66'));
};

describe('the number a reader presses in the still table', () => {
  test('should leave an arrow held with a modifier to the browser', async () => {
    await standing(thePage);
    await userEvent.click(stillTable.cellAt('last 5 minutes', 'vwap'));

    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');

    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();
  });

  test('should be written out from a link, without taking the focus', async () => {
    await standing(theLink);

    await waitFor(() => expect(theLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    expect(document.body).toHaveFocus();
  });

  test('should be the table’s one Tab stop', async () => {
    await standing(theLink);
    stillTable.section().focus();

    await userEvent.tab();
    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();

    await userEvent.tab();
    expect(stillTable.cellsWithFocus()).toEqual([]);
  });

  test('should keep asking for a press while the number pressed is a dash', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react')}/>);
    await stillTable.found();

    await userEvent.click(stillTable.cellAt('last 5 minutes', 'vwap'));

    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();
    expect(theLine()).toHaveTextContent('A screen reader says: press a number in the table.');
  });
});
