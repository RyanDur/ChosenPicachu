import {attempt, Maybe, maybe, nothing} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import {unions} from '@components/unions';
import {coinbase, Trade} from '@components/market';
import {plainCoinbase} from '@components/market/plainTypeScript';
import {CheckWay} from '../../readerSettings';

type PlantedFault = 'notJson' | 'otherMessage' | 'noPrice' | 'priceNotNumeric';

export type MadeUpMessage = {
  at: number;
  text: string;
  wrong?: PlantedFault;
};

const inTurn: readonly PlantedFault[] = ['notJson', 'otherMessage', 'noPrice', 'priceNotNumeric'];

const openingMilliseconds = Date.UTC(2026, 11, 3, 9);

const matchMessage = (at: number): Record<string, string | number> => ({
  type: 'match',
  trade_id: at + 1,
  price: `${100 + Math.round(5 * Math.sin(at / 2.5)) + at % 3}.00`,
  size: `${1 + at % 3}`,
  side: at * 7 % 3 === 0 ? 'buy' : 'sell',
  time: new Date(openingMilliseconds + at * 20_000).toISOString()
});

const written: Record<PlantedFault, (at: number) => string> = {
  notJson: () => '<html lang="en">502 Bad Gateway</html>',
  otherMessage: () => JSON.stringify({type: 'subscriptions', channels: []}),
  noPrice: at => JSON.stringify({...matchMessage(at), price: undefined}),
  priceNotNumeric: at => JSON.stringify({...matchMessage(at), price: 'n/a'})
};

const wrongAt = (at: number): Maybe<PlantedFault> =>
  at % 5 === 4 ? maybe(inTurn[Math.floor(at / 5) % inTurn.length]) : nothing();

const messageAt = (at: number): MadeUpMessage => wrongAt(at)
  .map((wrong): MadeUpMessage => ({at, text: written[wrong](at), wrong}))
  .orElse({at, text: JSON.stringify(matchMessage(at))});

const checksPassedWithMaybe = (text: string): number => attempt((): unknown => JSON.parse(text))
  .map(json => maybe(coinbase.MatchDecoder.decode(json))
    .map(row => coinbase.toTrade(row).map(() => 3).orElse(2))
    .orElse(1))
  .orElse(0);

const checksPassedWithTypeScriptAlone = (text: string): number =>
  unions.caseOf(plainCoinbase.parsed(text), {
    failed: (): number => 0,
    passed: ({held: json}): number => unions.caseOf(plainCoinbase.matched(json), {
      failed: (): number => 1,
      passed: ({held: row}): number => unions.caseOf(plainCoinbase.toTrade(row), {
        failed: (): number => 2,
        passed: (): number => 3
      })
    })
  });

const checksPassedBy: Record<CheckWay, (text: string) => number> = {
  maybe: checksPassedWithMaybe,
  'typescript-alone': checksPassedWithTypeScriptAlone
};

const checksPassed = (text: string, checkWay: CheckWay): number => checksPassedBy[checkWay](text);

const passedWords = ['parsed as JSON', 'has a match’s fields', 'its numbers are real'];

const passesEveryCheck = (text: string, checkWay: CheckWay): boolean =>
  checksPassed(text, checkWay) === passedWords.length;

const stoppedWords: Record<PlantedFault, string> = {
  notJson: 'did not parse as JSON',
  otherMessage: 'is not a match',
  noPrice: 'has no price',
  priceNotNumeric: 'its price is not a number'
};

const reasons: Record<PlantedFault, string> = {
  notJson: 'dropped: it is not JSON',
  otherMessage: 'dropped: it is not a match',
  noPrice: 'dropped: it has no price',
  priceNotNumeric: 'dropped: its price is not a number'
};

const kept = ({text}: MadeUpMessage, checkWay: CheckWay): boolean => passesEveryCheck(text, checkWay);

const saidOf = ({text, wrong}: MadeUpMessage, checkWay: CheckWay): string =>
  passesEveryCheck(text, checkWay)
    ? 'a trade'
    : maybe(wrong).map(dropped => reasons[dropped]).orElse('dropped');

const stopOf = ({text, wrong}: MadeUpMessage, checkWay: CheckWay): string[] =>
  passesEveryCheck(text, checkWay)
    ? ['a trade']
    : [...maybe(wrong).map(dropped => [stoppedWords[dropped]]).orElse([]), 'nothing'];

const traceOf = (message: MadeUpMessage, checkWay: CheckWay): string =>
  [...passedWords.slice(0, checksPassed(message.text, checkWay)), ...stopOf(message, checkWay)].join(' → ');

const newestTraced = (newestFirst: readonly MadeUpMessage[], checkWay: CheckWay): string =>
  maybe(newestFirst[0]).map(message => traceOf(message, checkWay)).orElse('');

const tradesAmong = (arrived: number): readonly Trade[] =>
  maybes.valuesIn(Array.from({length: arrived}, (_, at) => coinbase.decodeTrade(messageAt(at).text)));

export const madeUpFeed = {openingMilliseconds, messageAt, tradesAmong, kept, saidOf, traceOf, newestTraced};
