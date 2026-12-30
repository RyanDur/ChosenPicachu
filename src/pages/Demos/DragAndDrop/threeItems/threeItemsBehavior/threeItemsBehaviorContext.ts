import {createContext} from 'react';
import {ThreeItemsBehavior} from './threeItemsBehavior';

export const ThreeItemsBehaviorContext = createContext<ThreeItemsBehavior | undefined>(undefined);
