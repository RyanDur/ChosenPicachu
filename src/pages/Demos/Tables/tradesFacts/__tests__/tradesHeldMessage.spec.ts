import {tradePathSteps} from '../../builds/LiveTable/LiveTableBuild/TradePath';
import {TradesFacts, tradesFacts} from '../tradesFacts';
import {tradesHeldMessage} from '../tradesHeldMessage';

const aBuyDelivered: TradesFacts = {held: 3, cellsChanged: 24, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

const heardByThePage = (trades: TradesFacts): TradesFacts =>
  tradesHeldMessage.heard(structuredClone(tradesHeldMessage.telling(trades))).orElse(tradesFacts.noneYet);

const stepSays = (trades: TradesFacts, name: string): string | undefined =>
  tradePathSteps.of(heardByThePage(trades)).find(step => step.name === name)?.says;

describe('what the live frame tells its page, in the page’s words', () => {
  test('the path of a trade should say which trade was delivered', () => {
    expect(stepSays(aBuyDelivered, '2 · an action')).toBe('tradesArrived: a buy of 0.2 BTC');
  });

  test('the path of a trade should say how many cells the last write changed', () => {
    expect(stepSays(aBuyDelivered, '5 · the table')).toBe('24 of 30 cells written');
  });

  test('the line under the table should say how many trades are held and what the last write changed', () => {
    expect(tradesFacts.said(heardByThePage(aBuyDelivered))).toBe('3 trades held. The last write changed 24 of 30 cells.');
  });
});
