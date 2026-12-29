import {createContext} from 'react';
import {RenamedNames} from './renamedNames';

export const RenamedNamesContext = createContext<RenamedNames>(new Map());
