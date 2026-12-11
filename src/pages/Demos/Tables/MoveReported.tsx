import {FC} from 'react';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';
import {toldTermLook} from './toldTermLook';

export const MoveReported: FC = () =>
  <><dt className={toldTermLook}>The move report, which a screen reader announces:</dt> <dd
    className="told-value">{tableTold.said(useTableTold()).reportOr('nothing yet')}</dd></>;
