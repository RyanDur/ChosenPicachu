import {FC} from 'react';
import {TabAddresses, ToSavedTab} from '@page';
import {demoPages} from '../demo-pages';
import {demoTab} from '../demo-tab';

const addresses = {
  of: (tab: string): string => demoTab.address(demoTab.topicOf(tab)),
  ofPlace: demoPages.addressOfPlace
};

export const Room: FC = () => <TabAddresses.Provider value={addresses}><ToSavedTab/></TabAddresses.Provider>;
