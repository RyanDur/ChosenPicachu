import {useContext} from 'react';
import {NavigationType} from 'react-router';
import {LastMoveContext} from './lastMoveContext';

export const useLastMove = (): NavigationType => useContext(LastMoveContext);
