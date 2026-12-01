import {FC, PropsWithChildren} from 'react';

export const RowHeaderCell: FC<Required<PropsWithChildren>> = ({children}) =>
  <th scope="row" className="row-header cell muted-rule-after muted-rule-below">{children}</th>;
