import {gameChange} from '@components/chess/game';
import {unions} from '@components/unions';
import {useComputerGame} from '../../computerGameStart';
import {useDraw} from '../../game';
import {playerAction, useOpenGame} from '../../game/openGame';
import {MenuPick} from '../menuChoice';

export const useRunPick = (): (pick: MenuPick) => void => {
  const {kind, played, dispatch} = useOpenGame();
  const draw = useDraw();
  const {asksFor} = useComputerGame();
  const playsAgain = (): void => unions.caseOf(kind, {
    local: (): void => undefined,
    online: ({opponent, side, clock}): void => unions.caseOf(opponent, {
      computer: ({level}): void =>
        asksFor({level, color: side, clock}, said => dispatch(gameChange.explained({because: said}))),
      person: (): void => undefined
    })
  });
  return pick => unions.caseOf(pick, {
    claimsDraw: (): void => dispatch(gameChange.drawClaimed()),
    agreesDraw: (): void => dispatch(gameChange.drawAgreed()),
    resigns: (): void => dispatch(gameChange.resigned(played)),
    offersDraw: (): void => draw.offers(),
    resignsOnline: (): void => dispatch(playerAction.resignationChosen()),
    playsAgain
  });
};
