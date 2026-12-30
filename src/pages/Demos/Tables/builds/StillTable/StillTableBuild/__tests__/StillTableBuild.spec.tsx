import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {paragraphs} from '@__test_support/paragraphs';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {demosAt} from '@pages/Demos/__test_support';
import {stillTable} from '../../__test_support/stillTable';
import {numbersChoice} from '../../../../stillTablePart/__test_support/numbersChoice';

const search = '?demos-world=react&demos-numbers=set-1';
const stillTablePage = demosAt('tables/the-still-table', search);
const pressedTablePage = demosAt('tables/the-still-table', `${search}&demos-pressed=five-minutes,vwap`);

const numberRequest = 'A screen reader says: press a number in the table.';

const screenReaderLine = (): HTMLElement => paragraphs.opening(/^A screen reader says:/);

const standing = async (at: string): Promise<void> => {
  render(<TestApp at={at}/>);
  await waitFor(() => expect(stillTable.numberAt('last 5 minutes', 'vwap')).toBe('$97,405.66'));
};

describe('the number a reader presses in the still table', () => {
  test('should leave an arrow held with a modifier to the browser', async () => {
    await standing(stillTablePage);
    await stillTable.press('last 5 minutes', 'vwap');

    await stillTable.arrowLeftWithAlt();

    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();
  });

  test('should be written out from a link, without taking the focus', async () => {
    await standing(pressedTablePage);

    await waitFor(() => expect(screenReaderLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    expect(document.body).toHaveFocus();
  });

  test('should be the table’s one Tab stop', async () => {
    await standing(pressedTablePage);
    stillTable.section().focus();

    await stillTable.tabOn();
    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();

    await stillTable.tabOn();
    expect(stillTable.cellsWithFocus()).toEqual([]);
  });

  test('should keep asking for a press while the number pressed is a dash', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={demosAt('tables/the-still-table', '?demos-world=react')}/>);
    await stillTable.found();

    await stillTable.press('last 5 minutes', 'vwap');

    expect(stillTable.cellAt('last 5 minutes', 'vwap')).toHaveFocus();
    expect(screenReaderLine()).toHaveTextContent(numberRequest);
  });

  test('should be written out as a screen reader says it', async () => {
    await standing(stillTablePage);

    await stillTable.press('last 5 minutes', 'vwap');

    await waitFor(() => expect(screenReaderLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
  });

  test('should be kept in the address, so the reader can link to it', async () => {
    await standing(stillTablePage);

    await stillTable.press('last 5 minutes', 'vwap');

    expect(await appAddress.movedOnFrom(stillTablePage)).toBe(pressedTablePage);
  });

  test('should move with the arrow keys, and stop at the edge of the table', async () => {
    await standing(stillTablePage);
    await stillTable.press('last 5 minutes', 'vwap');

    await stillTable.pressKeys('{ArrowRight}', '{ArrowRight}', '{ArrowDown}');

    expect(stillTable.cellAt('last 15 minutes', 'change')).toHaveFocus();
    await waitFor(() => expect(screenReaderLine())
      .toHaveTextContent('A screen reader says: last 15 minutes, change, -$4.02'));
  });

  test('should wait for Space when the reader only tabs to it', async () => {
    await standing(stillTablePage);
    stillTable.section().focus();

    await stillTable.tabOn();
    expect(stillTable.cellAt('this minute', 'trades')).toHaveFocus();
    await numbersChoice.showOtherNumbers();
    await waitFor(() => expect(stillTable.numberAt('last 5 minutes', 'vwap')).toBe('$97,421.37'));
    expect(screenReaderLine()).toHaveTextContent(numberRequest);

    stillTable.section().focus();
    await stillTable.tabOn();
    await stillTable.pressKeys(' ');
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent('A screen reader says: this minute, trades, 3'));
  });
});

describe('going Back past a number pressed in the still table', () => {
  const pressesAnotherAfterChange = async (): Promise<void> => {
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    await numbersChoice.showOtherNumbers();
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,421.37'));
    await stillTable.press('this hour', 'trades');
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent('A screen reader says: this hour, trades, 755'));
  };

  test('should say the number pressed before it again', async () => {
    render(<TestApp cameFrom="/" at={pressedTablePage}/>);
    await pressesAnotherAfterChange();

    await appAddress.back();

    await waitFor(() => expect(screenReaderLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    expect(appAddress.shown()).toBe(pressedTablePage);
  });

  test('should let the arrow keys move on from the number pressed before it', async () => {
    render(<TestApp cameFrom="/" at={pressedTablePage}/>);
    await pressesAnotherAfterChange();

    await appAddress.back();
    await waitFor(() => expect(screenReaderLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    // a browser's own Back leaves the focus on the cell; the button that stands in for it here takes it
    stillTable.cellAt('this hour', 'trades').focus();
    await stillTable.pressKeys('{ArrowDown}');

    expect(stillTable.cellAt('last 15 minutes', 'vwap')).toHaveFocus();
  });

  test('should ask for a number again when none was pressed before it', async () => {
    render(<TestApp cameFrom="/" at={stillTablePage}/>);
    await numbersChoice.showOtherNumbers();
    await stillTable.press('this hour', 'trades');
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent('A screen reader says: this hour, trades, 755'));

    await appAddress.back();

    await waitFor(() => expect(screenReaderLine()).toHaveTextContent(numberRequest));
  });

  test('should bring Tab to the first number when none was pressed before it', async () => {
    render(<TestApp cameFrom="/" at={stillTablePage}/>);
    await numbersChoice.showOtherNumbers();
    await stillTable.press('this hour', 'trades');
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent('A screen reader says: this hour, trades, 755'));

    await appAddress.back();
    await waitFor(() => expect(screenReaderLine()).toHaveTextContent(numberRequest));
    stillTable.section().focus();
    await stillTable.tabOn();

    expect(stillTable.cellAt('this minute', 'trades')).toHaveFocus();
  });

  test('should leave the focus outside the table when the reader has left it', async () => {
    render(<TestApp cameFrom="/" at={pressedTablePage}/>);
    await pressesAnotherAfterChange();

    await appAddress.back();

    await waitFor(() => expect(screenReaderLine())
      .toHaveTextContent('A screen reader says: last 5 minutes, vwap, $97,405.66'));
    expect(stillTable.cellsWithFocus()).toEqual([]);
  });
});
