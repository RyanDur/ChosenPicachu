import {FC, PropsWithChildren} from 'react';
import {ExhibitFoot} from '../Exhibit';
import {stillExhibitName} from './stillExhibitName';

export const StillExhibitFoot: FC<PropsWithChildren> = ({children}) =>
  <ExhibitFoot><strong className="bold">{`${stillExhibitName}.`}</strong> {children}</ExhibitFoot>;
