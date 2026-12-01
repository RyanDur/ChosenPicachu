import {FC, PropsWithChildren} from 'react';
import {useLocation} from 'react-router';
import {RenamingAsWritten} from '@navigation/renaming';
import {renamedNames} from '@navigation/search-params';
import {renamedOnThePage} from './renamedOnThePage';

export const PageRenaming: FC<PropsWithChildren> = ({children}) =>
  <renamedNames.OldToNew.Provider value={renamedOnThePage.under(useLocation().pathname)}>
    <RenamingAsWritten/>
    {children}
  </renamedNames.OldToNew.Provider>;
