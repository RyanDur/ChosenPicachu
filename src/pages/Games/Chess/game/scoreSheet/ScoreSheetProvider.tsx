import {FC, PropsWithChildren, useMemo} from 'react';
import {scoreSheet} from '@components/chess/scoreSheet';
import {useOpenGame} from '../openGame';
import {ScoreSheetContext} from './scoreSheetContext';

export const ScoreSheetProvider: FC<PropsWithChildren> = ({children}) => {
  const {moves} = useOpenGame().played;
  const sheet = useMemo(() => scoreSheet.of(moves), [moves]);
  return <ScoreSheetContext.Provider value={sheet}>{children}</ScoreSheetContext.Provider>;
};
