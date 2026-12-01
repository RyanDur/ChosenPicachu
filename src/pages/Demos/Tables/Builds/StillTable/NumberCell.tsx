import {FC, PropsWithChildren} from 'react';

export const NumberCell: FC<Required<PropsWithChildren>> = ({children}) =>
  <td className="cell muted-rule-after muted-rule-below">{children}</td>;
