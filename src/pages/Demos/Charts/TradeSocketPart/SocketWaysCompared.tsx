import {classes} from '@components';
import {FC} from 'react';
import {useControls} from '../../Controls';
import {ChecksWritten} from '../../ReaderSettings';
import {WaysCompared} from '../WaysCompared';
import {wayHeads} from '../wayHeads';

type Way = {written: ChecksWritten; way: string; gives: string; expect: string};

const socketWays: readonly Way[] = [{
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

export const SocketWaysCompared: FC = () => {
  const {checksWritten} = useControls();
  return <WaysCompared>
    {socketWays.map(({written, way, gives, expect}) => {
      const isChosen = written === checksWritten;
      return <tr key={written} className={classes.of('way muted-rule-above', isChosen && 'field')} aria-current={isChosen || undefined}>
        <th scope="row" className={classes.of('way-cell paragraph bold', isChosen && 'muted-bar-beside')}>{way}</th>
        <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={wayHeads.gives}>{gives}</td>
        <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={wayHeads.expect}>{expect}</td>
      </tr>;
    })}
  </WaysCompared>;
};
