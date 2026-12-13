import {FC, PropsWithChildren} from 'react';
import {ResultNote} from '../Exhibit';

export const ArrangementHeld: FC<PropsWithChildren> = ({children}) =>
  <ResultNote label="The arrangement the store holds:">{children}</ResultNote>;
