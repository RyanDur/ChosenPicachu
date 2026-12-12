import {FC} from 'react';
import {useControls} from '../../Controls';
import {RequestWritten} from '../../ReaderSettings';
import {WaysCompared} from '../WaysCompared';
import {wayLook} from '../wayLook';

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
    'asked which kind we hold.',
  expect: 'We write bind and the stop ourselves. A request we stop arrives as a failure, so our code has to tell a ' +
    'stop from a refusal.'
}];

export const PastWaysCompared: FC = () => {
  const {requestWritten} = useControls();
  return <WaysCompared>
    {pastWays.map(({written, way, gives, expect}) => {
      const isChosen = written === requestWritten;
      return <tr key={written} className={wayLook.row(isChosen)} aria-current={isChosen || undefined}>
        <th scope="row" className={wayLook.name(isChosen)}>{way}</th>
        <td className={wayLook.told}>{gives}</td>
        <td className={wayLook.told}>{expect}</td>
      </tr>;
    })}
  </WaysCompared>;
};
