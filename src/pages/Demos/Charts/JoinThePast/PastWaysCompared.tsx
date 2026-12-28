import {classes} from '@components';
import {FC} from 'react';
import {useControls} from '../../Controls';
import {RequestWritten} from '../../ReaderSettings';
import {WaysCompared} from '../WaysCompared';
import {wayHeads} from '../wayHeads';

type Way = {written: RequestWritten; way: string; gives: string; expect: string};

const pastWays: readonly Way[] = [{
  written: 'async-result',
  way: 'With AsyncResult',
  gives: 'The request and its four checks read top to bottom as one chain. A failure carries its reason past every ' +
    'later step, to onFailure.',
  expect: 'New words to read: Result.Async, mBind, map, or, onSuccess and onFailure.'
}, {
  written: 'typescript-alone',
  way: 'With TypeScript alone',
  gives: 'Only the language: a promise of a union type. The compiler will not let us read the candles until we have ' +
    'asked which case we hold.',
  expect: 'We write bind and the stop ourselves. A request we stop arrives as a failure, so our code has to tell a ' +
    'stop from a refusal.'
}];

export const PastWaysCompared: FC = () => {
  const {requestWritten} = useControls();
  return <WaysCompared>
    {pastWays.map(({written, way, gives, expect}) => {
      const isChosen = written === requestWritten;
      return <tr key={written} className={classes.of('way muted-rule-above', isChosen && 'field')} aria-current={isChosen || undefined}>
        <th scope="row" className={classes.of('way-cell paragraph bold', isChosen && 'muted-bar-beside')}>{way}</th>
        <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={wayHeads.gives}>{gives}</td>
        <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={wayHeads.expect}>{expect}</td>
      </tr>;
    })}
  </WaysCompared>;
};
