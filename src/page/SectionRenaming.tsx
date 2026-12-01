import {FC, PropsWithChildren} from 'react';
import {useLocation} from 'react-router';
import {RenamingAsWritten} from '@navigation/renaming';
import {renamedNames} from '@navigation/search-params';
import {renamedInSection} from './renamedInSection';

export const SectionRenaming: FC<PropsWithChildren> = ({children}) =>
  <renamedNames.OldToNew.Provider value={renamedInSection.at(useLocation().pathname)}>
    <RenamingAsWritten/>
    {children}
  </renamedNames.OldToNew.Provider>;
