import {waitFor} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {framedFill} from '../StillTable/Vanilla';
import {stillTable} from '../__test_support/still-table';
import {framedPage} from '../__test_support/framedPage';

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

  test('should pay no heed to the choices from anywhere but its page', () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'}, 'https://elsewhere.example');

    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('should keep an earlier frame’s table as it was when the page speaks to a later frame', () => {
    tradeHistoryKeepsQuiet();
    stand();
    const earlierTable = stillTable.drawn();
    const later = stand();

    framedPage.says(later, {widths: 'sized', numbers: 'set-1'});

    expect(stillTable.numbersOf('this hour', earlierTable)).toEqual(['—', '—', '—', '—', '—', '—']);
  });
});
