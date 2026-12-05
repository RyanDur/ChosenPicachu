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

const setOne = ['702', '371', '331', '31.45', '$97,356.80', '+$31.70'];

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

  test('should fill its numbers from the set the page says the reader pressed', () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'});

    expect(stillTable.numbersOf('this hour')).toEqual(setOne);
  });

  test('should size its columns by what is in them when the page says the reader chose sized', () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'});

    expect(stillTable.drawn()).toHaveClass('columns-sized-by-content');
  });

  test('should let the style sheet deal its columns when the page says the reader changed to dealt', () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();
    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'});

    framedPage.says(framed, {widths: 'dealt', numbers: 'set-1'});

    expect(stillTable.drawn()).not.toHaveClass('columns-sized-by-content');
  });

  test('should pay no heed to the choices from anywhere but its page', () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'}, 'https://elsewhere.example');

    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('should say it is no longer busy once the page says a set, while the market is still quiet', async () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'});

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('should take away the line saying the market didn’t answer once the page says a set', async () => {
    tradeHistoryRefuses();
    const framed = stand();
    expect(await stillTable.refusal()).toBeInTheDocument();

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'});

    expect(stillTable.refusalShown()).not.toBeInTheDocument();
  });

  test('should tell its page it has applied the reader’s choices', async () => {
    tradeHistoryKeepsQuiet();
    const framed = stand();
    const tablesWhenHeard = framedPage.heardItApplied(framed);

    framedPage.says(framed, {widths: 'sized', numbers: 'set-1'});

    await waitFor(() => expect(tablesWhenHeard.map(table => stillTable.numbersOf('this hour', table)))
      .toContainEqual(setOne));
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
