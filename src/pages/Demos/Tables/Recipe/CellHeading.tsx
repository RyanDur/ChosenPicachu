import {FC, PropsWithChildren} from 'react';

export const CellHeading: FC<Required<PropsWithChildren>> = ({children}) =>
  <span className="cell-heading caption uppercase">{children}</span>;
