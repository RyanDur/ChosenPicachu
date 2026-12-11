import {useContext} from 'react';
import {Dealt, TheEagerTableDealt} from './theEagerTableDealt';

export const useEagerTableDealt = (): Dealt => useContext(TheEagerTableDealt);
