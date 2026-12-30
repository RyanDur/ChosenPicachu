import {FC} from 'react';
import {useControls} from '../../../readerSettings/useControls';
import {ResultNote} from '../../../Exhibit';
import {grabLabels} from './grabLabels';
import {tableFacts} from '../../tableFacts';
import {useTableFacts} from './useTableFacts';

export const ColumnGrabNote: FC = () => {
  const {world} = useControls();
  return <ResultNote className="told" label={grabLabels[world]}>{
    tableFacts.said(useTableFacts()).measuredOr('nothing yet. Press a header.', ['column'])}</ResultNote>;
};
