import {classes} from '@components';
import './WaysCompared.css';

export type Way<Written extends string> = {written: Written; way: string; gives: string; expect: string};

type Props<Written extends string> = {ways: readonly Way<Written>[]; chosen: Written};

export const WaysCompared = <Written extends string>({ways, chosen}: Props<Written>) =>
  <table className="ways-compared card hairline-outline">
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
        const isChosen = written === chosen;
        return <tr key={written} className={classes.of('muted-rule-above', isChosen && 'field')}
          aria-current={isChosen || undefined}>
          <th scope="row" className={classes.of('way-cell paragraph bold', isChosen && 'muted-bar-beside')}>{way}</th>
          <td className="way-cell paragraph">{gives}</td>
          <td className="way-cell paragraph">{expect}</td>
        </tr>;
      })}
    </tbody>
  </table>;
