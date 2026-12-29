import {classes} from '@components';
import './WaysTable.css';

export type Way<Written extends string> = {written: Written; way: string; gives: string; expect: string};

type Props<Written extends string> = {ways: readonly Way<Written>[]; chosen: Written};

const heads = {gives: 'What it gives us', expect: 'What to expect from it'};

export const WaysTable = <Written extends string>({ways, chosen}: Props<Written>) =>
  <section className="ways-room">
    <table className="ways-table card hairline-outline">
      <caption className="off-screen">The two ways, compared</caption>
      <thead className="way-heads">
        <tr>
          <th scope="col" className="way-cell caption uppercase">The way</th>
          <th scope="col" className="way-cell caption uppercase">{heads.gives}</th>
          <th scope="col" className="way-cell caption uppercase">{heads.expect}</th>
        </tr>
      </thead>
      <tbody className="ways">
        {ways.map(({written, way, gives, expect}) => {
          const isChosen = written === chosen;
          return <tr key={written} className={classes.of('way muted-rule-above', isChosen && 'field')} aria-current={isChosen || undefined}>
            <th scope="row" className={classes.of('way-cell paragraph bold', isChosen && 'muted-bar-beside')}>{way}</th>
            <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={heads.gives}>{gives}</td>
            <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={heads.expect}>{expect}</td>
          </tr>;
        })}
      </tbody>
    </table>
  </section>;
