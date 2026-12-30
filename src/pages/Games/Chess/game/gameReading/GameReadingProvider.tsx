import {FC, PropsWithChildren, useMemo} from 'react';
import {gameReading} from '@components/chess/game';
import {useOpenGame} from '../openGame';
import {useShownMove} from '../shownMove';
import {GameReadingContext} from './gameReadingContext';

export const GameReadingProvider: FC<PropsWithChildren> = ({children}) => {
  const {played} = useOpenGame();
  const {replayPoint} = useShownMove();
  const reading = useMemo(() => gameReading.of(played, replayPoint), [played, replayPoint]);
  return <GameReadingContext.Provider value={reading}>{children}</GameReadingContext.Provider>;
};
