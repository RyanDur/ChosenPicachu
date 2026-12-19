import {FC} from 'react';
import {TabAddresses, ToSavedTab} from '@frame';
import {demoTab} from '../demo-tab';

const demoTabAddress = (tab: string): string => demoTab.address(demoTab.topicOf(tab));

export const Room: FC = () =>
  <TabAddresses.Provider value={demoTabAddress}><ToSavedTab/></TabAddresses.Provider>;
