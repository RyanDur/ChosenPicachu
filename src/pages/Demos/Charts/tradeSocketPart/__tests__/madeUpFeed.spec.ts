import {coinbase} from '@components/market';
import {coinbaseWithTypeScriptAlone} from '@components/market/plainTypeScript';
import {madeUpFeed} from '../madeUpFeed';

const droppedByDecodeTrade = (at: number): boolean => coinbase.decodeTrade(madeUpFeed.messageAt(at).text).isNothing;

const traceAt = (at: number): string => madeUpFeed.traceOf(madeUpFeed.messageAt(at), 'maybe');

describe('the made-up feed’s trace, against decodeTrade', () => {
  test('a good match passes all three checks, and decodeTrade keeps it', () => {
    expect(droppedByDecodeTrade(0)).toBe(false);
    expect(traceAt(0)).toBe('parsed as JSON → has a match’s fields → its numbers are real → a trade');
  });

  test('a message that is not JSON stops at the first check, and decodeTrade drops it', () => {
    expect(droppedByDecodeTrade(4)).toBe(true);
    expect(traceAt(4)).toBe('did not parse as JSON → nothing');
  });

  test('a message that is not a match stops at the second check, and decodeTrade drops it', () => {
    expect(droppedByDecodeTrade(9)).toBe(true);
    expect(traceAt(9)).toBe('parsed as JSON → is not a match → nothing');
  });

  test('a match with no price stops at the second check, and decodeTrade drops it', () => {
    expect(droppedByDecodeTrade(14)).toBe(true);
    expect(traceAt(14)).toBe('parsed as JSON → has no price → nothing');
  });

  test('a match whose price is not a number stops at the third check, and decodeTrade drops it', () => {
    expect(droppedByDecodeTrade(19)).toBe(true);
    expect(traceAt(19)).toBe('parsed as JSON → has a match’s fields → its price is not a number → nothing');
  });

  test('a message every check passes is traced to a trade, whatever fault it was written with', () => {
    const aGoodMatch = madeUpFeed.messageAt(0);

    expect(madeUpFeed.traceOf({...aGoodMatch, wrong: 'notJson'}, 'maybe'))
      .toBe('parsed as JSON → has a match’s fields → its numbers are real → a trade');
  });

  test('a message a check stops is traced to nothing, though it was written with no fault', () => {
    const notJson = madeUpFeed.messageAt(4);

    expect(madeUpFeed.traceOf({at: notJson.at, text: notJson.text}, 'maybe')).toBe('nothing');
  });

  test('a message every check passes is listed as a trade, whatever fault it was written with', () => {
    const aGoodMatch = madeUpFeed.messageAt(0);

    expect(madeUpFeed.saidOf({...aGoodMatch, wrong: 'notJson'}, 'maybe')).toBe('a trade');
  });
});

const droppedWithTypeScriptAlone = (at: number): boolean =>
  coinbaseWithTypeScriptAlone.decodeTrade(madeUpFeed.messageAt(at).text).type === 'failed';

const tracedWithTypeScriptAlone = (at: number): string =>
  madeUpFeed.traceOf(madeUpFeed.messageAt(at), 'typescript-alone');

describe('the made-up feed’s trace with TypeScript alone, against its decodeTrade', () => {
  test('a good match passes all three checks, and decodeTrade keeps it', () => {
    expect(droppedWithTypeScriptAlone(0)).toBe(false);
    expect(tracedWithTypeScriptAlone(0)).toBe('parsed as JSON → has a match’s fields → its numbers are real → a trade');
  });

  test('a message that is not JSON stops at the first check, and decodeTrade drops it', () => {
    expect(droppedWithTypeScriptAlone(4)).toBe(true);
    expect(tracedWithTypeScriptAlone(4)).toBe('did not parse as JSON → nothing');
  });

  test('a message that is not a match stops at the second check, and decodeTrade drops it', () => {
    expect(droppedWithTypeScriptAlone(9)).toBe(true);
    expect(tracedWithTypeScriptAlone(9)).toBe('parsed as JSON → is not a match → nothing');
  });

  test('a match with no price stops at the second check, and decodeTrade drops it', () => {
    expect(droppedWithTypeScriptAlone(14)).toBe(true);
    expect(tracedWithTypeScriptAlone(14)).toBe('parsed as JSON → has no price → nothing');
  });

  test('a match whose price is not a number stops at the third check, and decodeTrade drops it', () => {
    expect(droppedWithTypeScriptAlone(19)).toBe(true);
    expect(tracedWithTypeScriptAlone(19))
      .toBe('parsed as JSON → has a match’s fields → its price is not a number → nothing');
  });
});
