import {FC} from 'react';
import {TabAddressesContext, SavedTabRedirect} from '@page/SavedTabRedirect';
import {practiceAddress} from '@pages/Practice';

const addresses = {
  of: (tab: string): string => practiceAddress.of(practiceAddress.concernForSavedTab(tab)),
  ofPlace: practiceAddress.ofPlace
};

export const Room: FC = () =>
  <TabAddressesContext.Provider value={addresses}><SavedTabRedirect/></TabAddressesContext.Provider>;
