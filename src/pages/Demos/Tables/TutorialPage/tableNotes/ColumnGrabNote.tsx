import {FC} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {ResultNote} from '../../../Exhibit';
import {grabLabels} from './grabLabels';
import {toldByTheTable} from '../../toldByTheTable';
import {useTableTold} from './useTableTold';

export const ColumnGrabNote: FC = () => {
  const {world} = useControls();
  return <ResultNote className="told" label={grabLabels[world]}>{
    toldByTheTable.said(useTableTold()).measuredOr('nothing yet. Press a header.', ['column'])}</ResultNote>;
};
