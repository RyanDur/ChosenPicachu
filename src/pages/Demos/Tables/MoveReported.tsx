import {FC} from 'react';
import {ResultNote} from '../Exhibit';
import {tableTold} from './table-told';
import {useTableTold} from './useTableTold';

export const MoveReported: FC = () =>
  <ResultNote className="told" label="The move report, which a screen reader announces:">{
    tableTold.said(useTableTold()).reportOr('nothing yet')}</ResultNote>;
