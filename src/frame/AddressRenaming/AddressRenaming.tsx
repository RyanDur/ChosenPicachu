import {FC, PropsWithChildren} from 'react';
import {useLocation} from 'react-router';
import {RenamedNamesContext} from '@navigation/searchParams';
import {addressRenames} from './addressRenames';
import {RenamedAddressRedirect} from './RenamedAddressRedirect';

export const AddressRenaming: FC<PropsWithChildren> = ({children}) =>
  <RenamedNamesContext.Provider value={addressRenames.under(useLocation().pathname)}>
    {/* React runs sibling effects in tree order, so the renaming runs before a child's replace */}
    <RenamedAddressRedirect/>
    {children}
  </RenamedNamesContext.Provider>;
