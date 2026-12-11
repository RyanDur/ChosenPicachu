import {createContext} from 'react';
import {BodyEvents, HeaderEvents} from '@components/DragSortableTable';

export const TheEagerTableHandlers = createContext<HeaderEvents & BodyEvents>({});
