import {FC, PropsWithChildren} from 'react';
import {wayHeads} from './wayHeads';
import './WaysCompared.css';

export const WaysCompared: FC<PropsWithChildren> = ({children}) =>
  <section className="ways-room">
    <table className="ways-compared card hairline-outline">
      <caption className="off-screen">The two ways, compared</caption>
      <thead className="way-heads">
        <tr>
          <th scope="col" className="way-cell caption uppercase">The way</th>
          <th scope="col" className="way-cell caption uppercase">{wayHeads.gives}</th>
          <th scope="col" className="way-cell caption uppercase">{wayHeads.expect}</th>
        </tr>
      </thead>
      <tbody className="ways">
        {children}
      </tbody>
    </table>
  </section>;
