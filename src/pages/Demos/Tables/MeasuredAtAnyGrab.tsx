import {FC} from 'react';
import {ResultNote} from '../Exhibit';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';

export const MeasuredAtAnyGrab: FC = () =>
  <ResultNote className="told" label="Measured at the grab:">{
    tableTold.said(useTableTold()).measuredOr('nothing yet. Press a grip or a header.', ['column', 'row'])}</ResultNote>;
