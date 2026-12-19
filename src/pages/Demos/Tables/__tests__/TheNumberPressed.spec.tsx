import {render, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {paragraphOpening} from '@__test_support/paragraph';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {demosAt} from '@pages/Demos/__test_support';
import {stillTable} from '../Builds/__test_support/still-table';
import {numbersChoice} from '../__test_support';

const search = '?demos-world=react&demos-numbers=set-1';
const thePage = demosAt('tables/the-still-table', search);
const theLink = demosAt('tables/the-still-table', `${search}&demos-pressed=five-minutes,vwap`);

const theLine = (): HTMLElement => paragraphOpening(/^A screen reader says:/);

const standing = async (at: string): Promise<void> => {
  render(<TestApp at={at}/>);
  await waitFor(() => expect(stillTable.numberAt('last 5 minutes', 'vwap')).toBe('$97,405.66'));
};

describe('the number a reader presses in the still table', () => {
  test('should ask for a press before there is one', async () => {
    await standing(thePage);

    expect(theLine()).toHaveTextContent('A screen reader says: press a number in the table.');
  });

  test('should be written out as a screen reader says it', async () => {
    await standing(thePage);

    await userEvent.click(stillTable.cellAt('last 5 minutes', 'vwap'));

    await waitFor(() => expect(theLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
  });

  test('should be kept in the address by its lookback and its measure', async () => {
    await standing(thePage);

    await userEvent.click(stillTable.cellAt('last 5 minutes', 'vwap'));

    expect(decodeURIComponent(await appAddress.movedOnFrom(thePage))).toBe(theLink);
  });

  test('should move with the arrow keys, the focus with it', async () => {
    await standing(thePage);
    await userEvent.click(stillTable.cellAt('last 5 minutes', 'vwap'));

    await userEvent.keyboard('{ArrowDown}{ArrowRight}');

    expect(stillTable.cellAt('last 15 minutes', 'change')).toHaveFocus();
    await waitFor(() => expect(theLine())
      .toHaveTextContent('A screen reader says: last 15 minutes, change, -$4.02'));
  });

  test('should not be the number Tab only reaches', async () => {
    await standing(thePage);
    stillTable.section().focus();

    await userEvent.tab();

    expect(stillTable.cellAt('this minute', 'trades')).toHaveFocus();
    expect(theLine()).toHaveTextContent('A screen reader says: press a number in the table.');
  });

  test('should be the focused number on Enter', async () => {
    await standing(thePage);
    stillTable.section().focus();
    await userEvent.tab();

    await userEvent.keyboard('{Enter}');

    await waitFor(() => expect(theLine()).toHaveTextContent('A screen reader says: this minute, trades, 12'));
  });

  test('should leave an arrow held with a modifier to the browser', async () => {
    await standing(thePage);
    await userEvent.click(stillTable.cellAt('last 5 minutes', 'vwap'));

    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');

    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();
  });

  test('should be the table’s one Tab stop', async () => {
    await standing(theLink);
    stillTable.section().focus();

    await userEvent.tab();
    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();

    await userEvent.tab();
    expect(stillTable.cellsWithFocus()).toEqual([]);
  });

  test('should be written out from a link, without taking the focus', async () => {
    await standing(theLink);

    await waitFor(() => expect(theLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    expect(document.body).toHaveFocus();
  });

  test('should be written out again when the numbers change', async () => {
    await standing(theLink);

    await numbersChoice.showOtherNumbers();

    await waitFor(() => expect(theLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,421.37'));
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
