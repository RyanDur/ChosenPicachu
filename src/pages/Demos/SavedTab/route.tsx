import {FC} from 'react';
import {SavedTabAddress, ToSavedTab} from '@page';
import {demoTab} from '../demo-tab';

const demoTabAddress = (tab: string): string => demoTab.address(demoTab.topicOf(tab));

export const Room: FC = () =>
  <SavedTabAddress.Provider value={demoTabAddress}><ToSavedTab/></SavedTabAddress.Provider>;
