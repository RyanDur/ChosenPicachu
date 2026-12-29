import {waitFor} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@components/market/__test_support';
import stillHtml from '../StillTable/vanilla/still-table.html?raw';
import {framedFill} from '../StillTable/vanilla';
import {numberPressedMessage} from '../../numberPressedMessage';
import {numberSaidMessage} from '../../numberSaidMessage';
import {pressedNumber} from '../../pressedNumber';
import {stillTable} from '../StillTable/__test_support/stillTable';

const aWindowOfItsOwn = (): Window => {
  const frame = document.createElement('iframe');
  document.body.append(frame);
  return maybe(frame.contentWindow).orElse(window);
};

const stand = (feedSettings = environment): Window => {
  document.body.innerHTML = stillHtml;
  const framed = aWindowOfItsOwn();
  framedFill.into(document, framed, feedSettings);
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

      await stillTable.press('this hour', 'vwap');

      await waitFor(() => expect(lastWords()).toBe('this hour, vwap, $50,001.93'));
      expect(pressesTold).toEqual(['hour,vwap']);
    });

    test('should wait for Space when the reader only tabs to it', async () => {
      await standFilled();
      stillTable.section().focus();

      await stillTable.tabOn();
      expect(stillTable.cellAt('this minute', 'trades')).toHaveFocus();
      await stillTable.pressKeys(' ');

      await stillTable.press('this hour', 'vwap');
      await waitFor(() => expect(pressesTold).toContain('hour,vwap'));
      expect(pressesTold).toEqual(['minute,trades', 'hour,vwap']);
    });

    test('should have nothing said of it while it is a dash', async () => {
      tradeHistoryKeepsQuiet();
      stand();

      await stillTable.press('this hour', 'vwap');

      await waitFor(() => expect(pressesTold).toEqual(['hour,vwap']));
      expect(lastWords()).toBe('nothing');
    });

    test('should not be told as pressed again when its number arrives', async () => {
      tradeHistoryAnswers(recentTradesNewestFirst);
      stand();

      await stillTable.press('this hour', 'vwap');

      await waitFor(() => expect(lastWords()).toBe('this hour, vwap, $50,001.93'));
      expect(pressesTold).toEqual(['hour,vwap']);
    });
  });
});
