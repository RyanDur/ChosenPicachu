import {waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {maybe} from '@ryandur/sand';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {framedFill} from '../StillTable/Vanilla';
import {numberPressedMessage} from '../../numberPressedMessage';
import {numberSaidMessage} from '../../numberSaidMessage';
import {pressedNumber} from '../../pressedNumber';
import {stillTable} from '../__test_support/still-table';

const aWindowOfItsOwn = (): Window => {
  const frame = document.createElement('iframe');
  document.body.append(frame);
  return maybe(frame.contentWindow).orElse(window);
};

const stand = (exchange = environment): Window => {
  document.body.innerHTML = stillHtml;
  const framed = aWindowOfItsOwn();
  framedFill.into(document, framed, exchange);
  return framed;
};

describe('the still frame', () => {
  test('should show a dash for every number, and say it is busy, until the market answers', async () => {
    tradeHistoryKeepsQuiet();
    stand();

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('should fill its numbers from the market’s recent trades', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    stand();

    await waitFor(() => expect(stillTable.numbersOf('this hour'))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('should say under the table that the market didn’t answer when it refuses', async () => {
    tradeHistoryRefuses();
    stand();

    expect(await stillTable.refusal()).toBeInTheDocument();
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('should keep its dashes and say nothing when no market is configured', () => {
    stand({...environment, tradeHistory: ''});

    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
    expect(stillTable.drawn()).toHaveAttribute('aria-busy', 'false');
    expect(stillTable.lineUnder()).toHaveTextContent('');
  });

  describe('a number pressed in it', () => {
    const pressesTold: string[] = [];
    const wordsTold: string[] = [];
    const lastWords = (): string => wordsTold[wordsTold.length - 1];
    const hearing = ({data}: MessageEvent): void => {
      numberPressedMessage.heard(data).map(pressed =>
        pressesTold.push(pressed.map(pressedNumber.writtenFrom).orElse('none')));
      numberSaidMessage.heard(data).map(said => wordsTold.push(said.orElse('nothing')));
    };
    const standFilled = async (): Promise<void> => {
      tradeHistoryAnswers(recentTradesNewestFirst);
      stand();
      await waitFor(() => expect(stillTable.numberAt('this hour', 'vwap')).toBe('$50,001.93'));
    };
    beforeEach(() => {
      pressesTold.length = 0;
      wordsTold.length = 0;
      window.addEventListener('message', hearing);
    });
    afterEach(() => window.removeEventListener('message', hearing));

    test('should tell the page which number it is and what a screen reader says of it', async () => {
      await standFilled();

      await userEvent.click(stillTable.cellAt('this hour', 'vwap'));

      await waitFor(() => expect(lastWords()).toBe('this hour, vwap, $50,001.93'));
      expect(pressesTold).toEqual(['hour,vwap']);
    });

    test('should move with the arrow keys, the focus with it', async () => {
      await standFilled();
      await userEvent.click(stillTable.cellAt('this hour', 'vwap'));

      await userEvent.keyboard('{ArrowUp}{ArrowLeft}');

      expect(stillTable.cellAt('last 15 minutes', 'volume')).toHaveFocus();
      await waitFor(() => expect(pressesTold)
        .toEqual(['hour,vwap', 'fifteen-minutes,vwap', 'fifteen-minutes,volume']));
    });

    test('should not be the number Tab only reaches', async () => {
      await standFilled();
      stillTable.section().focus();

      await userEvent.tab();

      expect(stillTable.cellAt('this minute', 'trades')).toHaveFocus();
      expect(pressesTold).toEqual([]);
    });

    test('should be the focused number on Enter', async () => {
      await standFilled();
      stillTable.section().focus();
      await userEvent.tab();

      await userEvent.keyboard('{Enter}');

      await waitFor(() => expect(pressesTold).toEqual(['minute,trades']));
    });

    test('should be the table’s one Tab stop', async () => {
      await standFilled();
      await userEvent.click(stillTable.cellAt('this hour', 'vwap'));

      await userEvent.tab({shift: true});
      await userEvent.tab();

      expect(stillTable.cellAt('this hour', 'vwap')).toHaveFocus();
    });

    test('should have nothing said of it while it is a dash', async () => {
      tradeHistoryKeepsQuiet();
      stand();

      await userEvent.click(stillTable.cellAt('this hour', 'vwap'));

      await waitFor(() => expect(pressesTold).toEqual(['hour,vwap']));
      expect(lastWords()).toBe('nothing');
    });

    test('should not be told as pressed again when its number arrives', async () => {
      tradeHistoryAnswers(recentTradesNewestFirst);
      stand();

      await userEvent.click(stillTable.cellAt('this hour', 'vwap'));

      await waitFor(() => expect(lastWords()).toBe('this hour, vwap, $50,001.93'));
      expect(pressesTold).toEqual(['hour,vwap']);
    });
  });
});
