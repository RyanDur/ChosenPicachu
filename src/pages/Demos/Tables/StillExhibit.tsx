import {FC, PropsWithChildren} from 'react';
import {Exhibit} from '../Exhibit';
import {stillExhibitName} from './stillExhibitName';

export const StillExhibit: FC<PropsWithChildren> = ({children}) =>
  <Exhibit name={stillExhibitName}>{children}</Exhibit>;
