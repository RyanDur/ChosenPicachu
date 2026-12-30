import {FC} from 'react';
import {RequestWay} from '../../readerSettings';
import {Way, WaysTable} from '../WaysTable';

const pastWays: readonly Way<RequestWay>[] = [{
  setting: 'async-result',
  label: 'With AsyncResult',
  gives: 'The request and its four checks read top to bottom as one chain. A failure carries its reason past every ' +
    'later step, to onFailure.',
  expect: 'New words to read: Result.Async, mBind, map, or, onSuccess and onFailure.'
}, {
  setting: 'typescript-alone',
  label: 'With TypeScript alone',
  gives: 'Only the language: a promise of a union type. The compiler will not let us read the candles until we have ' +
    'asked which case we hold.',
  expect: 'We write bind and the stop ourselves. A request we stop arrives as a failure, so our code has to tell a ' +
    'stop from a refusal.'
}];

export const PastWaysTable: FC = () =>
  <WaysTable ways={pastWays} dial="requestWay"/>;
