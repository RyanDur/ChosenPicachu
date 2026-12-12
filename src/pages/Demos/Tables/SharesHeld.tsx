import {FC} from 'react';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';

export const SharesHeld: FC = () =>
  <><dt className={toldTermLook}>The shares the table holds:</dt> <dd className="told-value">{
    tableTold.said(useTableTold()).sharesOr('none yet. The widths are the style sheet’s until a handle is focused or pressed.')
  }</dd></>;
