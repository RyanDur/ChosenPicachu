import {waitFor} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import stillHtml from '../StillTable/Vanilla/still-table.html?raw';
import {framedFill, framedMessages} from '../StillTable/Vanilla';
import {stillTable} from '../__test_support/still-table';
import {choicesMessage} from '../../choicesMessage';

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

// jsdom's postMessage sends no origin and no source, so a message posted in it is never from the frame's page
const heardAMessageNotFromItsPage = (framed: Window): Promise<void> => {
  const heard = new Promise<void>(resolve => framed.addEventListener('message', () => resolve(), {once: true}));
  framed.postMessage(choicesMessage.telling({widths: 'sized', numbers: 'set-1'}), '*');
  return heard;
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

  test('should keep its dashes when it hears a message not from its page', async () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    await heardAMessageNotFromItsPage(framed);

    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });
});

describe('a message the still frame hears', () => {
  test('should be from its page when its own page sends it', () => {
    const framed = aWindowOfItsOwn();

    expect(framedMessages.fromItsPage(framed, new MessageEvent('message', {origin: framed.origin, source: framed.parent}))).toBe(true);
  });

  test('should not be from its page when another origin sends it', () => {
    const framed = aWindowOfItsOwn();

    expect(framedMessages.fromItsPage(framed, new MessageEvent('message', {origin: 'https://elsewhere.example', source: framed.parent})))
      .toBe(false);
  });

  test('should not be from its page when another window of the same origin sends it', () => {
    const framed = aWindowOfItsOwn();
    const anotherWindow = aWindowOfItsOwn();

    expect(framedMessages.fromItsPage(framed, new MessageEvent('message', {origin: framed.origin, source: anotherWindow})))
      .toBe(false);
  });
});
