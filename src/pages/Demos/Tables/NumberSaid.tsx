import {FC} from 'react';
import {Maybe} from '@ryandur/sand';
import {ResultNote} from '../Exhibit';

export const NumberSaid: FC<{said: Maybe<string>}> = ({said}) =>
  <ResultNote className="told" label="A screen reader says:">{said.orElse('press a number in the table.')}</ResultNote>;
