import {FC, PropsWithChildren} from 'react';
import '../NumberMark.css';

export const NumberedNote: FC<PropsWithChildren<{value: number}>> = ({value, children}) =>
  <li className="note paragraph" value={value}><span className="number-mark inked-pill">{value}</span><span>{children}</span></li>;
