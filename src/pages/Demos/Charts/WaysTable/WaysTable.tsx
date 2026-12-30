import {FC} from 'react';
import {classes} from '@components';
import {useControls} from '../../readerSettings/useControls';
import {CheckWay, RequestWay} from '../../readerSettings';
import './WaysTable.css';

export type Way<Setting extends string> = {setting: Setting; label: string; gives: string; expect: string};

type Props =
  | {ways: readonly Way<CheckWay>[]; dial: 'checkWay'}
  | {ways: readonly Way<RequestWay>[]; dial: 'requestWay'};

const heads = {gives: 'What it gives us', expect: 'What to expect from it'};

export const WaysTable: FC<Props> = ({ways, dial}) => {
  const chosen = useControls()[dial];

  return <section className="ways-room">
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
        {ways.map(({setting, label, gives, expect}) => {
          const isChosen = setting === chosen;
          return <tr key={setting} className={classes.of('way muted-rule-above', isChosen && 'field')} aria-current={isChosen || undefined}>
            <th scope="row" className={classes.of('way-cell paragraph bold', isChosen && 'muted-bar-beside')}>{label}</th>
            <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={heads.gives}>{gives}</td>
            <td className="way-cell way-told paragraph caption-before uppercase-before" data-head={heads.expect}>{expect}</td>
          </tr>;
        })}
      </tbody>
    </table>
  </section>;
};
