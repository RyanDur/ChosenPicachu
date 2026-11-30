import {useContext} from 'react';
import {PushedLast} from './PushedLast';

export const usePushedLast = (): boolean => useContext(PushedLast);
