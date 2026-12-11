import {useContext} from 'react';
import {BodyEvents, HeaderEvents} from '@components/DragSortableTable';
import {TheEagerTableHandlers} from './theEagerTableHandlers';

export const useEagerTableHandlers = (): HeaderEvents & BodyEvents => useContext(TheEagerTableHandlers);
