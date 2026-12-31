import {FC, ReactNode, ToggleEvent} from 'react';
import {matchOn} from '@ryandur/sand';
import {Menu} from '@components/Menu';
import {unions} from '@components/unions';
import {CarriedLink} from '@navigation/carriedLink';
import {chessPlaces, useMovesCard} from '../../chessAddress';
import {useGameReading} from '../../game/gameReading';
import {useOpenGame} from '../../game/openGame';
import {menuChoices, useMenuChoice} from '../menuChoice';
import {gameMenuId} from './gameMenuId';
import {LichessGameItems} from './LichessGameItems';
import {PlayAgainItem} from './PlayAgainItem';
import {SharedBoardItems} from './SharedBoardItems';
import {useRunPick} from './useRunPick';
import './GameMenu.css';

const toggledTo = matchOn(['open', 'closed']);

export const GameMenu: FC = () => {
  const {kind} = useOpenGame();
  const reading = useGameReading();
  const {shown} = useMovesCard();
  const {choice, dispatch} = useMenuChoice();
  const runPick = useRunPick();
  const runsChoice = ({newState}: ToggleEvent<HTMLMenuElement>): void => {
    toggledTo(newState, {
      open: (): void => dispatch(menuChoices.ran()),
      closed: (): void => {
        unions.someCaseOf(choice, {
          chosen: ({chose}): void => {
            dispatch(menuChoices.ran());
            runPick(chose);
          }
        });
      }
    });
  };
  return <>
    <button type="button" className="chess-menu-opener card-pressable attentive paragraph bold"
      popoverTarget={gameMenuId}>Game<span className="chess-menu-arrow" aria-hidden="true">▾</span></button>
    <Menu key={shown ? 'shown' : 'hidden'} id={gameMenuId} tabIndex={-1} popover="auto"
      className="raised-card sub-title" aria-label="Game" onToggle={runsChoice}>
      {unions.caseOf(kind, {
        local: (): ReactNode => <SharedBoardItems/>,
        online: (): ReactNode => <LichessGameItems/>
      })}
      {reading.hasEnded() && <PlayAgainItem/>}
      <li>
        <CarriedLink className="choosable" to={chessPlaces.dashboard}
          leaving={chessPlaces.gameNames}>Back to the dashboard</CarriedLink>
      </li>
    </Menu>
  </>;
};
