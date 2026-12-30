import {attempt, Maybe, maybe, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import {coinbase, Trade} from '@components/market';
import {coinbaseWithTypeScriptAlone} from '@components/market/plainTypeScript';
import {ChecksWritten} from '../../readerSettings';

type WrongOnPurpose = 'notJson' | 'notAMatch' | 'noPrice' | 'priceNotANumber';

export type MadeUpMessage = {
  at: number;
  text: string;
  wrong?: WrongOnPurpose;
};

const inTurn: readonly WrongOnPurpose[] = ['notJson', 'notAMatch', 'noPrice', 'priceNotANumber'];

const theOpening = Date.UTC(2026, 11, 3, 9);

const aMatch = (at: number): Record<string, string | number> => ({
  type: 'match',
  trade_id: at + 1,
  price: `${100 + Math.round(5 * Math.sin(at / 2.5)) + at % 3}.00`,
  size: `${1 + at % 3}`,
  side: at * 7 % 3 === 0 ? 'buy' : 'sell',
  time: new Date(theOpening + at * 20_000).toISOString()
});

const written: Record<WrongOnPurpose, (at: number) => string> = {
  notJson: () => '<html lang="en">502 Bad Gateway</html>',
  notAMatch: () => JSON.stringify({type: 'subscriptions', channels: []}),
  noPrice: at => JSON.stringify({...aMatch(at), price: undefined}),
  priceNotANumber: at => JSON.stringify({...aMatch(at), price: 'n/a'})
};

const wrongAt = (at: number): Maybe<WrongOnPurpose> =>
  at % 5 === 4 ? maybe(inTurn[Math.floor(at / 5) % inTurn.length]) : nothing();

const messageAt = (at: number): MadeUpMessage => wrongAt(at)
  .map((wrong): MadeUpMessage => ({at, text: written[wrong](at), wrong}))
  .orElse({at, text: JSON.stringify(aMatch(at))});

const checksPassedWithMaybe = (text: string): number => attempt((): unknown => JSON.parse(text))
  .map(json => maybe(coinbase.MatchDecoder.decode(json))
    .map(row => coinbase.toTrade(row).map(() => 3).orElse(2))
    .orElse(1))
  .orElse(0);

const checksPassedWithTypeScriptAlone = (text: string): number =>
  unions.caseOf(coinbaseWithTypeScriptAlone.parsed(text), {
    failed: (): number => 0,
    passed: ({held: json}): number => unions.caseOf(coinbaseWithTypeScriptAlone.matched(json), {
      failed: (): number => 1,
      passed: ({held: row}): number => unions.caseOf(coinbaseWithTypeScriptAlone.toTrade(row), {
        failed: (): number => 2,
        passed: (): number => 3
      })
    })
  });

const checksPassedBy: Record<ChecksWritten, (text: string) => number> = {
  maybe: checksPassedWithMaybe,
  'typescript-alone': checksPassedWithTypeScriptAlone
};

const checksPassed = (text: string, checksWritten: ChecksWritten): number => checksPassedBy[checksWritten](text);

const passedWords = ['parsed as JSON', 'has a match’s fields', 'its numbers are real'];

const passesEveryCheck = (text: string, checksWritten: ChecksWritten): boolean =>
  checksPassed(text, checksWritten) === passedWords.length;

const stoppedWords: Record<WrongOnPurpose, string> = {
  notJson: 'did not parse as JSON',
  notAMatch: 'is not a match',
  noPrice: 'has no price',
  priceNotANumber: 'its price is not a number'
};

const reasons: Record<WrongOnPurpose, string> = {
  notJson: 'dropped: it is not JSON',
  notAMatch: 'dropped: it is not a match',
  noPrice: 'dropped: it has no price',
  priceNotANumber: 'dropped: its price is not a number'
};

const kept = ({text}: MadeUpMessage, checksWritten: ChecksWritten): boolean => passesEveryCheck(text, checksWritten);

const saidOf = ({text, wrong}: MadeUpMessage, checksWritten: ChecksWritten): string =>
  passesEveryCheck(text, checksWritten)
    ? 'a trade'
    : maybe(wrong).map(dropped => reasons[dropped]).orElse('dropped');

const stopOf = ({text, wrong}: MadeUpMessage, checksWritten: ChecksWritten): string[] =>
  passesEveryCheck(text, checksWritten)
    ? ['a trade']
    : [...maybe(wrong).map(dropped => [stoppedWords[dropped]]).orElse([]), 'nothing'];

const traceOf = (message: MadeUpMessage, checksWritten: ChecksWritten): string =>
  [...passedWords.slice(0, checksPassed(message.text, checksWritten)), ...stopOf(message, checksWritten)].join(' → ');

const newestTraced = (newestFirst: readonly MadeUpMessage[], checksWritten: ChecksWritten): string =>
  maybe(newestFirst[0]).map(message => traceOf(message, checksWritten)).orElse('');

const tradesAmong = (arrived: number): readonly Trade[] =>
  Array.from({length: arrived}, (_, at) => messageAt(at))
    .flatMap(({text}) => coinbase.decodeTrade(text).map(trade => [trade]).orElse([]));

export const madeUpFeed = {opening: theOpening, messageAt, tradesAmong, kept, saidOf, traceOf, newestTraced};
