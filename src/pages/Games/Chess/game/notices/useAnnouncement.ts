import {gameWords} from '../../gameWords';
import {useGameReading} from '../gameReading';
import {useOpenGame} from '../openGame';
import {useShownMove} from '../shownMove';
import {useDraw} from '../useDraw';
import {useScoreSheet} from '../scoreSheet';
import {joinedSentences} from './joinedSentences';
import {useWarning} from './useWarning';

export const useAnnouncement = (): string => {
  const {kind} = useOpenGame();
  const {at: moveShown, whenJustReplayed} = useShownMove();
  const reading = useGameReading();
  const draw = useDraw();
  const warning = useWarning();
  const sheet = useScoreSheet();
  const heardOfGame = whenJustReplayed(sheet.after(moveShown).said)
    .orElse(gameWords.heard(kind, reading, draw.said));
  return joinedSentences.of(heardOfGame, warning.heard);
};
