import {FC} from 'react';
import {TabAddresses, ToSavedTab} from '@page';
import {practiceAddress} from '@pages/Practice';

const addresses = {
  of: (tab: string): string => practiceAddress.of(practiceAddress.concernForSavedTab(tab)),
  ofPlace: practiceAddress.ofPlace
};

export const Room: FC = () => <TabAddresses.Provider value={addresses}><ToSavedTab/></TabAddresses.Provider>;
