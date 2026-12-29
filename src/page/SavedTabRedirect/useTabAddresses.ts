import {useContext} from 'react';
import {TabAddresses, TabAddressesContext} from './tabAddressesContext';

export const useTabAddresses = (): TabAddresses => useContext(TabAddressesContext);
