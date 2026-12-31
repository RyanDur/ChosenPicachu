import {TradesFacts, tradesFacts} from '../tradesFacts';

const beforeDelivery: TradesFacts = {held: 3, cellsChanged: 24};
const deliveredBuy: TradesFacts = {...beforeDelivery, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.2}}};

describe('whether two readings of the trades are alike', () => {
  test('the same delivery read twice should be alike', () => {
    expect(tradesFacts.alike(deliveredBuy, structuredClone(deliveredBuy))).toBe(true);
  });

  test('two readings from before any delivery should be alike', () => {
    expect(tradesFacts.alike(beforeDelivery, {...beforeDelivery})).toBe(true);
  });

  test('a reading that holds another number of trades should not be alike', () => {
    expect(tradesFacts.alike(deliveredBuy, {...deliveredBuy, held: 4})).toBe(false);
  });

  test('a reading whose last write changed another number of cells should not be alike', () => {
    expect(tradesFacts.alike(deliveredBuy, {...deliveredBuy, cellsChanged: 6})).toBe(false);
  });

  test('the first delivery should not be alike with the reading before it', () => {
    expect(tradesFacts.alike(beforeDelivery, deliveredBuy)).toBe(false);
  });

  test('a delivery with more trades should not be alike', () => {
    expect(tradesFacts.alike(deliveredBuy, {
      ...deliveredBuy, delivered: {tradeCount: 2, newest: {takerSide: 'buy', size: 0.2}}
    })).toBe(false);
  });

  test('a delivery whose newest trade is a sell should not be alike with one that is a buy', () => {
    expect(tradesFacts.alike(deliveredBuy, {
      ...deliveredBuy, delivered: {tradeCount: 1, newest: {takerSide: 'sell', size: 0.2}}
    })).toBe(false);
  });

  test('a delivery whose newest trade is another size should not be alike', () => {
    expect(tradesFacts.alike(deliveredBuy, {
      ...deliveredBuy, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.3}}
    })).toBe(false);
  });
});
