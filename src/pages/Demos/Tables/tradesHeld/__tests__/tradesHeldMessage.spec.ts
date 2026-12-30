import {tradePathSaid} from '../../builds/LiveTable/LiveTableBuild/TradePath';
import {TradesHeld, tradesHeld} from '../tradesHeld';
import {tradesHeldMessage} from '../tradesHeldMessage';

const aBuyDelivered: TradesHeld = {held: 3, cellsChanged: 24, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

const heardByThePage = (trades: TradesHeld): TradesHeld =>
  tradesHeldMessage.heard(structuredClone(tradesHeldMessage.telling(trades))).orElse(tradesHeld.noneYet);

const stepSays = (trades: TradesHeld, name: string): string | undefined =>
  tradePathSaid.of(heardByThePage(trades)).find(step => step.name === name)?.says;

describe('what the live frame tells its page, in the page’s words', () => {
  test('the path of a trade should say which trade was delivered', () => {
    expect(stepSays(aBuyDelivered, '2 · an action')).toBe('tradesArrived: a buy of 0.2 BTC');
  });

  test('the path of a trade should say how many cells the last write changed', () => {
    expect(stepSays(aBuyDelivered, '5 · the table')).toBe('24 of 30 cells written');
  });

  test('the line under the table should say how many trades are held and what the last write changed', () => {
    expect(tradesHeld.said(heardByThePage(aBuyDelivered))).toBe('3 trades held. The last write changed 24 of 30 cells.');
  });
});
