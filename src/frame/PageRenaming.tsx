import {FC, PropsWithChildren} from 'react';
import {useLocation} from 'react-router';
import {RenamingAsWritten} from '@navigation/RenamingAsWritten';
import {renamedNames} from '@navigation/searchParams';
import {renamedOnThePage} from './renamedOnThePage';

export const PageRenaming: FC<PropsWithChildren> = ({children}) =>
  <renamedNames.OldToNew.Provider value={renamedOnThePage.under(useLocation().pathname)}>
    {/* React runs sibling effects in tree order, so the renaming runs before a child's replace */}
    <RenamingAsWritten/>
    {children}
  </renamedNames.OldToNew.Provider>;
