import {FC, PropsWithChildren} from 'react';
import {Held, tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';

type Props = PropsWithChildren<{readonly of: readonly Held[]}>;

export const MeasuredAtTheGrab: FC<Props> = ({of, children}) =>
  <><dt className={toldTermLook}>Measured at the grab:</dt> <dd className="told-value">{
    tableTold.said(useTableTold()).measuredOr(children, of)}</dd></>;
