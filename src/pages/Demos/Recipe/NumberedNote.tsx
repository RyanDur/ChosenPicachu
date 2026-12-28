import {FC, PropsWithChildren} from 'react';

export const NumberedNote: FC<PropsWithChildren<{value: number}>> = ({value, children}) =>
  <li className="note paragraph" value={value}><span className="number-mark caption inverse-ink hairline-outline pill-cornered">{value}</span><span>{children}</span></li>;
