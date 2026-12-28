import {useContext} from 'react';
import {PushedLast} from './pushedLast';

export const usePushedLast = (): boolean => useContext(PushedLast);
