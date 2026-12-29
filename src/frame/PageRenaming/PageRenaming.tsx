import {FC, PropsWithChildren} from 'react';
import {useLocation} from 'react-router';
import {RenamedAddressRedirect} from '@navigation/RenamedAddressRedirect';
import {RenamedNamesContext} from '@navigation/searchParams';
import {renamedOnThePage} from './renamedOnThePage';

export const PageRenaming: FC<PropsWithChildren> = ({children}) =>
  <RenamedNamesContext.Provider value={renamedOnThePage.under(useLocation().pathname)}>
    {/* React runs sibling effects in tree order, so the renaming runs before a child's replace */}
    <RenamedAddressRedirect/>
    {children}
  </RenamedNamesContext.Provider>;
