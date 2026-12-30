import {FC} from 'react';
import {useTableFacts} from './useTableFacts';
import {rowsFacts} from '../../tableFacts';
import {useRowsFacts} from './useRowsFacts';
import {ResultNote} from '../../../Exhibit';
import {arrangementLabel} from './arrangementLabel';

export const HeldOrderNote: FC = () =>
  <ResultNote className="told" label={arrangementLabel}>{rowsFacts.heldWorded(useTableFacts().arrangement)(useRowsFacts())}</ResultNote>;
