import {useContext} from 'react';
import {HeaderEvents, HeaderEventsContext} from './headerEventsContext';

export const useHeaderEvents = (): HeaderEvents => useContext(HeaderEventsContext);
