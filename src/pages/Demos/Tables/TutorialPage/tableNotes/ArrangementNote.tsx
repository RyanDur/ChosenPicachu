import {FC} from 'react';
import {useTableFacts} from './useTableFacts';
import {rowsFacts} from '../../tableFacts';
import {useRowsFacts} from './useRowsFacts';
import {ResultNote} from '../../../Exhibit';
import {arrangementLabel} from './arrangementLabel';

export const ArrangementNote: FC = () =>
  <ResultNote className="told" label={arrangementLabel}>{
    rowsFacts.arrangementWorded(useTableFacts().arrangement)(useRowsFacts())}</ResultNote>;
