import {FC, PropsWithChildren} from 'react';
import {useLocation} from 'react-router';
import {RenamedAddressRedirect} from '@navigation/RenamedAddressRedirect';
import {RenamedNamesContext} from '@navigation/searchParams';
import {pageRenames} from './pageRenames';

export const PageRenaming: FC<PropsWithChildren> = ({children}) =>
  <RenamedNamesContext.Provider value={pageRenames.under(useLocation().pathname)}>
    {/* React runs sibling effects in tree order, so the renaming runs before a child's replace */}
    <RenamedAddressRedirect/>
    {children}
  </RenamedNamesContext.Provider>;
