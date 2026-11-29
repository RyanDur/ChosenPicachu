import {FC, PropsWithChildren} from 'react';
import {NumberMark} from './NumberMark';

export const NumberedNote: FC<PropsWithChildren<{value: number}>> = ({value, children}) =>
  <li className="note paragraph" value={value}><NumberMark>{value}</NumberMark><span>{children}</span></li>;
