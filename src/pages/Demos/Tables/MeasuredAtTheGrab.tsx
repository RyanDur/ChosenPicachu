import {FC} from 'react';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';

export const MeasuredAtTheGrab: FC<{pressed: string}> = ({pressed}) =>
  <><dt className={toldTermLook}>Measured at the grab:</dt> <dd className="told-value">{
    tableTold.said(useTableTold()).measuredOr(`nothing yet. Press ${pressed}.`)}</dd></>;
