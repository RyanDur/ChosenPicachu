import {screen, waitFor} from '@testing-library/react';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {framedFill} from '../StillTable/Vanilla';
import {ReaderChoices, readerChose} from '../../readerChose';
import {readerChoseApplied} from '../../readerChoseApplied';
import {stillTable} from '../__test_support/still-table';

const refusal = 'The market didn’t answer. Reload to try again.';

const stand = (exchange = environment): void => {
  document.body.innerHTML = stillHtml;
  onTestFinished(framedFill.into(document, exchange));
};

const thePageSays = (choices: ReaderChoices, origin = window.origin): void => {
  window.dispatchEvent(new MessageEvent('message', {data: readerChose.telling(choices), origin, source: window}));
};

const setOne = ['702', '371', '331', '31.45', '$97,356.80', '+$31.70'];

describe('the still frame', () => {
  test('shows a dash for every number, and says it is busy, until the market answers', async () => {
    tradeHistoryKeepsQuiet();
    stand();

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('fills its numbers from the market’s recent trades', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    stand();

    await waitFor(() => expect(stillTable.numbersOf('this hour')).toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('says under the table that the market didn’t answer when it refuses', async () => {
    tradeHistoryRefuses();
    stand();

    expect(await screen.findByText(refusal)).toBeInTheDocument();
    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
  });

  test('keeps its dashes and says nothing when no market is configured', () => {
    stand({...environment, tradeHistory: ''});

    expect(stillTable.numberAt('this hour', 'trades')).toBe('—');
    expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  test('fills its numbers from the set the page says the reader pressed', () => {
    tradeHistoryKeepsQuiet();
    stand();

    thePageSays({widths: 'sized', numbers: 'set-1'});

    expect(stillTable.numbersOf('this hour')).toEqual(setOne);
  });

  test('keeps the set the page said when the market answers after it', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    stand();

    thePageSays({widths: 'sized', numbers: 'set-1'});

    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));
    expect(stillTable.numbersOf('this hour')).toEqual(setOne);
  });

  test('pays no heed to the choices from anywhere but its page', () => {
    tradeHistoryKeepsQuiet();
    stand();

    thePageSays({widths: 'sized', numbers: 'set-1'}, 'https://elsewhere.example');

    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('says it is no longer busy once the page says a set, while the market is still quiet', async () => {
    tradeHistoryKeepsQuiet();
    stand();

    thePageSays({widths: 'sized', numbers: 'set-1'});

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('takes away the line saying the market didn’t answer once the page says a set', async () => {
    tradeHistoryRefuses();
    stand();
    expect(await screen.findByText(refusal)).toBeInTheDocument();

    thePageSays({widths: 'sized', numbers: 'set-1'});

    expect(screen.queryByText(refusal)).not.toBeInTheDocument();
  });

  test('tells its page it has applied the reader’s choices, with the set already in the table', async () => {
    tradeHistoryKeepsQuiet();
    stand();
    const numbersWhenTold: string[][] = [];
    const listening = new AbortController();
    onTestFinished(() => listening.abort());
    window.addEventListener('message', ({data}) => {
      if (readerChoseApplied.heard(data)) numbersWhenTold.push(stillTable.numbersOf('this hour'));
    }, {signal: listening.signal});

    thePageSays({widths: 'sized', numbers: 'set-1'});

    await waitFor(() => expect(numbersWhenTold).toContainEqual(setOne));
  });

  test('no longer hears its page once it is stopped', () => {
    tradeHistoryKeepsQuiet();
    document.body.innerHTML = stillHtml;
    const stop = framedFill.into(document, environment);

    stop();
    thePageSays({widths: 'sized', numbers: 'set-1'});

    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });
});
