import {useContext} from 'react';
import {ThePlayer} from './thePlayer';

export const usePlayer = (): ThePlayer => useContext(ThePlayer);
