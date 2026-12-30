import {useContext} from 'react';
import {BodyEvents, BodyEventsContext} from './bodyEventsContext';

export const useBodyEvents = (): BodyEvents => useContext(BodyEventsContext);
