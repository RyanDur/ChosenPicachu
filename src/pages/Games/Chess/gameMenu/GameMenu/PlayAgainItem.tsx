import {FC, ReactNode} from 'react';
import {unions} from '@components/unions';
import {usePlayer} from '@components/lichess';
import {CarriedLink} from '@navigation/carriedLink';
import {chessPlaces} from '../../chessAddress';
import {useOpenGame} from '../../game/openGame';
import {MenuPickItem} from './MenuPickItem';

export const PlayAgainItem: FC = () => {
  const {kind} = useOpenGame();
  const {whenSignedIn} = usePlayer();
  return unions.caseOf(kind, {
    local: ({clock}): ReactNode => <li>
      <CarriedLink className="choosable" to={chessPlaces.toNewGame(clock)}
        leaving={chessPlaces.namesDroppedAtBoard} replace={false}>Play again</CarriedLink>
    </li>,
    online: ({opponent}): ReactNode => unions.caseOf(opponent, {
      computer: (): ReactNode => whenSignedIn(() =>
        <MenuPickItem pick={{type: 'playsAgain'}}>Play again</MenuPickItem>),
      person: (): ReactNode => null
    })
  });
};
