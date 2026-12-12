import {FC, PropsWithChildren} from 'react';
import './WaysCompared.css';

export const WaysCompared: FC<PropsWithChildren> = ({children}) =>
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
      {children}
    </tbody>
  </table>;
