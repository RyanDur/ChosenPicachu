import {FC} from 'react';
import {useControls} from '../../Controls';
import {ChecksWritten} from '../../ReaderSettings';
import {Way, WaysTable} from '../WaysTable';

const socketWays: readonly Way<ChecksWritten>[] = [{
  written: 'maybe',
  way: 'With Maybe',
  gives: 'The checks read top to bottom as one chain. The first starts the Maybe, and each check after it reaches the ' +
    'value through mBind, which runs only while the Maybe holds one.',
  expect: 'New words to read: Maybe, attempt, map and mBind.'
}, {
  written: 'typescript-alone',
  way: 'With TypeScript alone',
  gives: 'Only the language: a union type whose cases each carry a type field that names the case. The compiler will ' +
    'not let us read the value until we have asked which case we hold.',
  expect: 'The chain reads from the inside out, because bind is a function we call and not a method on the value. We ' +
    'also keep which state the connection is in, opening, open or stopped, in a small store of its own, and read it when ' +
    'the connection opens or closes.'
}];

export const SocketWaysTable: FC = () =>
  <WaysTable ways={socketWays} chosen={useControls().checksWritten}/>;
