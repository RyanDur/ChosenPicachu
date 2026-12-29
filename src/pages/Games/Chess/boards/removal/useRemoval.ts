import {useContext} from 'react';
import {RemovalContext} from './removalContext';

export const useRemoval = () => useContext(RemovalContext);
