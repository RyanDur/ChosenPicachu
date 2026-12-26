import {useContext} from 'react';
import {TheMoves} from './theMoves';

export const useMoves = (): number => useContext(TheMoves);
