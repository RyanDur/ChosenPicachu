import {createContext} from 'react';
import {Maybe} from '@ryandur/sand';

type TabAddresses = {
  readonly of: (tab: string) => string;
  readonly ofPlace: (place: string) => Maybe<string>;
};

const noProvider = (): never => {
  throw new Error('ToSavedTab needs a TabAddresses.Provider');
};

export const TabAddresses = createContext<TabAddresses>({of: noProvider, ofPlace: noProvider});
