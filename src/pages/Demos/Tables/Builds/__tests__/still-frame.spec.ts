import {screen, waitFor, within} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {framedFill} from '../StillTable/Vanilla';
import {ReaderChoices, choicesMessage} from '../../choicesMessage';
import {choicesAppliedMessage} from '../../choicesAppliedMessage';
import {stillTable} from '../__test_support/still-table';

const refusal = 'The market didn’t answer. Reload to try again.';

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

const thePageSays = (framed: Window, choices: ReaderChoices, origin = framed.origin): void => {
  framed.dispatchEvent(new MessageEvent('message', {data: choicesMessage.telling(choices), origin, source: framed.parent}));
};

const numbersIn = (table: HTMLElement): string[] =>
  maybe(within(table).getByRole('rowheader', {name: 'this hour'}).closest('tr'))
    .map(row => [...row.cells].slice(1).map(cell => cell.textContent ?? '')).orElse([]);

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
    const framed = stand();

    thePageSays(framed, {widths: 'sized', numbers: 'set-1'});

    expect(stillTable.numbersOf('this hour')).toEqual(setOne);
  });

  test('pays no heed to the choices from anywhere but its page', () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    thePageSays(framed, {widths: 'sized', numbers: 'set-1'}, 'https://elsewhere.example');

    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('says it is no longer busy once the page says a set, while the market is still quiet', async () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    thePageSays(framed, {widths: 'sized', numbers: 'set-1'});

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('takes away the line saying the market didn’t answer once the page says a set', async () => {
    tradeHistoryRefuses();
    const framed = stand();
    expect(await screen.findByText(refusal)).toBeInTheDocument();

    thePageSays(framed, {widths: 'sized', numbers: 'set-1'});

    expect(screen.queryByText(refusal)).not.toBeInTheDocument();
  });

  test('tells its page it has applied the reader’s choices, with the set already in the table', async () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();
    const numbersWhenTold: string[][] = [];
    const listening = new AbortController();
    onTestFinished(() => listening.abort());
    window.addEventListener('message', ({data}) => {
      if (choicesAppliedMessage.heard(data)) numbersWhenTold.push(stillTable.numbersOf('this hour'));
    }, {signal: listening.signal});

    thePageSays(framed, {widths: 'sized', numbers: 'set-1'});

    await waitFor(() => expect(numbersWhenTold).toContainEqual(setOne));
  });

  test('keeps an earlier frame’s table as it was when the page speaks to a later frame', () => {
    tradeHistoryKeepsQuiet();
    stand();
    const earlierTable = screen.getByRole('table', {name: 'Totals by lookback'});
    const later = stand();

    thePageSays(later, {widths: 'sized', numbers: 'set-1'});

    expect(numbersIn(earlierTable)).toEqual(['—', '—', '—', '—', '—', '—']);
  });
});
