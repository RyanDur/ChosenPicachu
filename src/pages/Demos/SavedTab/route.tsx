import {FC} from 'react';
import {TabAddressesContext, SavedTabRedirect} from '@page';
import {demoPages} from '../demoPages';
import {demoTab} from '../demoTab';

const addresses = {
  of: (tab: string): string => demoTab.address(demoTab.fromSaved(tab)),
  ofPlace: demoPages.addressOfPlace
};

export const Room: FC = () =>
  <TabAddressesContext.Provider value={addresses}><SavedTabRedirect/></TabAddressesContext.Provider>;
