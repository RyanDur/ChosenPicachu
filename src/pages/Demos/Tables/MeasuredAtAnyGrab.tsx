import {FC} from 'react';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';

export const MeasuredAtAnyGrab: FC = () =>
  <><dt className={toldTermLook}>Measured at the grab:</dt> <dd className="told-value">{
    tableTold.said(useTableTold()).measuredOr('nothing yet. Press a grip or a header.', ['column', 'row'])}</dd></>;
