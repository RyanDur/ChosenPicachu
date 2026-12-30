import {FC, PropsWithChildren} from 'react';
import {GameFocusProvider} from './gameFocus';
import {GameReadingProvider} from './gameReading';
import {OpenGameProvider} from './openGame';
import {ScoreSheetProvider} from './scoreSheet';
import {ShownMoveProvider} from './shownMove';

export const ChessGameProvider: FC<PropsWithChildren<{id: string}>> = ({id, children}) =>
  <OpenGameProvider id={id}>
    <ShownMoveProvider>
      <GameReadingProvider>
        <ScoreSheetProvider>
          <GameFocusProvider>{children}</GameFocusProvider>
        </ScoreSheetProvider>
      </GameReadingProvider>
    </ShownMoveProvider>
  </OpenGameProvider>;
