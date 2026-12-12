import {FC} from 'react';
import {classes} from '@components';
import {useControls} from '../../Controls';
import {ChecksWritten} from '../../ReaderSettings';
import './WaysCompared.css';

type Way = {written: ChecksWritten; way: string; gives: string; expect: string};

const ways: readonly Way[] = [{
  written: 'maybe',
  way: 'With Maybe',
  gives: 'The checks read top to bottom as one chain. The first starts the Maybe, and each check after it reaches the ' +
    'value through mBind, which runs only while the Maybe holds one.',
  expect: 'New words to read: Maybe, attempt, map and mBind.'
}, {
  written: 'typescript-alone',
  way: 'With TypeScript alone',
  gives: 'Only the language: a union type with a kind on each case. The compiler will not let us read the value ' +
    'until we have asked which kind we hold.',
  expect: 'The chain reads from the inside out, because bind is a function we call and not a method on the value. We ' +
    'also keep which state the connection is in, opening, open or stopped, in a small store of its own, and read it when ' +
    'the connection opens or closes.'
}];

export const WaysCompared: FC = () => {
  const {checksWritten} = useControls();
  return <table className="ways-compared card hairline-outline rounded-corners">
    <caption className="off-screen">The two ways, compared</caption>
    <thead>
      <tr>
        <th scope="col" className="way-cell caption uppercase">The way</th>
        <th scope="col" className="way-cell caption uppercase">What it gives us</th>
        <th scope="col" className="way-cell caption uppercase">What to expect from it</th>
      </tr>
    </thead>
    <tbody>
      {ways.map(({written, way, gives, expect}) => {
        const chosen = written === checksWritten;
        return <tr key={written} className={classes.of('muted-rule-above', chosen && 'field')}
          aria-current={chosen || undefined}>
          <th scope="row" className={classes.of('way-cell paragraph bold', chosen && 'muted-bar-beside')}>{way}</th>
          <td className="way-cell paragraph">{gives}</td>
          <td className="way-cell paragraph">{expect}</td>
        </tr>;
      })}
    </tbody>
  </table>;
};
