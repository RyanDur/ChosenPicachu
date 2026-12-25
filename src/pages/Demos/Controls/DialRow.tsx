import {FC, PropsWithChildren} from 'react';
import './DialRow.css';

export const DialRow: FC<PropsWithChildren> = ({children}) =>
  <li className="dial-row veiled-rule-below">{children}</li>;
