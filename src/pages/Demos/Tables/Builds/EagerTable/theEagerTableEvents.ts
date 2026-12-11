import {createContext} from 'react';
import {BodyEvents, HeaderEvents} from '@components/DragSortableTable';

export const TheEagerTableEvents = createContext<HeaderEvents & BodyEvents>({});
