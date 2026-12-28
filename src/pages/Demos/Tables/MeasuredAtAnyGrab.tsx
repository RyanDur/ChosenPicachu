import {FC} from 'react';
import {useControls} from '../Controls';
import {ResultNote} from '../Exhibit';
import {grabLabels} from './grabLabels';
import {toldByTheTable} from './toldByTheTable';
import {useTableTold} from './useTableTold';

export const MeasuredAtAnyGrab: FC = () => {
  const {world} = useControls();
  return <ResultNote className="told" label={grabLabels[world]}>{
    toldByTheTable.said(useTableTold()).measuredOr('nothing yet. Press a grip or a header.', ['column', 'row'])}</ResultNote>;
};
