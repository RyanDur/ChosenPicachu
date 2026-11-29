import {FC, PropsWithChildren} from 'react';
import {NumberMark} from './NumberMark';

export const NumberedNote: FC<PropsWithChildren<{number: number}>> = ({number, children}) =>
  <li className="note paragraph"><NumberMark>{number}</NumberMark><span>{children}</span></li>;
