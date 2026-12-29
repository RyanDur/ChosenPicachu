import {createContext} from 'react';

export const PageFocusContext = createContext<() => boolean>(() => true);
