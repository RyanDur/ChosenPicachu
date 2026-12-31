import {useContext} from 'react';
import {useKeptGames} from '../../keptGames';
import {keepFailures} from './keepFailures';
import {OpenGameContext} from './openGameContext';

type KeepFailureWords = {readonly said: string; readonly heard: string};

export const useKeepFailureWords = (): KeepFailureWords => {
  const open = useContext(OpenGameContext);
  const keptSoFar = useKeptGames().isKept(open.id);
  return {said: keepFailures.said(open, keptSoFar), heard: keepFailures.heard(open, keptSoFar)};
};
