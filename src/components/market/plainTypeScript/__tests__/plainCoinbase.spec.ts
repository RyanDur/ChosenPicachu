import {feedFrames} from '../../__test_support';
import {Track} from '../tracks';
import {coinbase, Trade} from '../../coinbase';
import {plainCoinbase} from '../plainCoinbase';

const keptWithTypeScriptAlone = (track: Track<Trade>): Trade | null =>
  track.type === 'passed' ? track.held : null;

const keptByBoth = (raw: string): {withMaybe: Trade | null; withTypeScriptAlone: Trade | null} => ({
  withMaybe: coinbase.decodeTrade(raw).orNull(),
  withTypeScriptAlone: keptWithTypeScriptAlone(plainCoinbase.decodeTrade(raw))
});

describe('the three checks, written with TypeScript alone, beside the checks written with Maybe', () => {
  test('should keep the same trade from a match', () => {
    const {withMaybe, withTypeScriptAlone} = keptByBoth(feedFrames.trade(100));

    expect(withTypeScriptAlone).toEqual(withMaybe);
    expect(withTypeScriptAlone).not.toBeNull();
  });

  test('should drop text that is not JSON, as the checks with Maybe do', () => {
    expect(keptByBoth('{"type": "match"')).toEqual({withMaybe: null, withTypeScriptAlone: null});
  });

  test('should drop a message that is not a match, as the checks with Maybe do', () => {
    expect(keptByBoth(feedFrames.ticker(100))).toEqual({withMaybe: null, withTypeScriptAlone: null});
  });

  test('should drop the last match Coinbase sends on subscribing, which has every field of a match', () => {
    const lastMatch = JSON.stringify({...JSON.parse(feedFrames.trade(100)), type: 'last_match'});

    expect(keptByBoth(lastMatch)).toEqual({withMaybe: null, withTypeScriptAlone: null});
  });

  test('should drop a match whose price is blank, as the checks with Maybe do', () => {
    expect(keptByBoth(feedFrames.tradeWith({price: '', id: 1}))).toEqual({withMaybe: null, withTypeScriptAlone: null});
  });

  test('should drop a match whose time is not a time, as the checks with Maybe do', () => {
    const untimed = JSON.stringify({type: 'match', trade_id: 1, price: '100', size: '0.5', side: 'buy', time: 'noon'});

    expect(keptByBoth(untimed)).toEqual({withMaybe: null, withTypeScriptAlone: null});
  });
});
