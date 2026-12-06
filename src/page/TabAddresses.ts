import {createContext} from 'react';

const noProvider = (): string => {
  throw new Error('ToSavedTab needs a TabAddresses.Provider');
};

export const TabAddresses = createContext<(tab: string) => string>(noProvider);
