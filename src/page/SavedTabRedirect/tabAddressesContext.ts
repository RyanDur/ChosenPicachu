import {createContext} from 'react';
import {Maybe} from '@ryandur/sand';

export type TabAddresses = {
  readonly of: (tab: string) => string;
  readonly ofPlace: (place: string) => Maybe<string>;
};

const noProvider = (): never => {
  throw new Error('SavedTabRedirect needs a TabAddressesContext.Provider');
};

export const TabAddressesContext = createContext<TabAddresses>({of: noProvider, ofPlace: noProvider});
