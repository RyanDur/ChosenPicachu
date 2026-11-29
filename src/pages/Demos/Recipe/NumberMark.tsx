import {FC, PropsWithChildren} from 'react';
import './NumberMark.css';

export const NumberMark: FC<PropsWithChildren> = ({children}) =>
  <span className="number-mark caption inverse-ink hairline-outline pill-cornered">{children}</span>;
