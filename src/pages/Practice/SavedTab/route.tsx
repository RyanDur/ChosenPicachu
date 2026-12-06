import {FC} from 'react';
import {SavedTabAddress, ToSavedTab} from '@page';
import {practiceAddress} from '@pages/Practice';

const practiceTabAddress = (tab: string): string => practiceAddress.of(practiceAddress.concernForSavedTab(tab));

export const Room: FC = () =>
  <SavedTabAddress.Provider value={practiceTabAddress}><ToSavedTab/></SavedTabAddress.Provider>;
