import {FC} from 'react';
import {TabAddresses, ToSavedTab} from '@frame';
import {practiceAddress} from '@pages/Practice';

const practiceTabAddress = (tab: string): string => practiceAddress.of(practiceAddress.concernForSavedTab(tab));

export const Room: FC = () =>
  <TabAddresses.Provider value={practiceTabAddress}><ToSavedTab/></TabAddresses.Provider>;
