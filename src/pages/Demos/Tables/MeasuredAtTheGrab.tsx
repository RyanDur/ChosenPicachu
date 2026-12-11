import {FC, PropsWithChildren} from 'react';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';

export const MeasuredAtTheGrab: FC<PropsWithChildren> = ({children}) =>
  <><dt className={toldTermLook}>Measured at the grab:</dt> <dd className="told-value">{
    tableTold.said(useTableTold()).measuredOr(children)}</dd></>;
