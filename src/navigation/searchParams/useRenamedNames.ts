import {useContext} from 'react';
import {RenamedNames} from './renamedNames';
import {RenamedNamesContext} from './renamedNamesContext';

export const useRenamedNames = (): RenamedNames => useContext(RenamedNamesContext);
