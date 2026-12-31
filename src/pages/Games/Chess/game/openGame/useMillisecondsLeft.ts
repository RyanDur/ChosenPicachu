import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {Side} from '@components/chess/pieces';
import {OpenGameContext} from './openGameContext';

export const useMillisecondsLeft = (side: Side): number =>
  maybe(useContext(OpenGameContext).clock).map(({left}) => left[side]).orElse(Infinity);
