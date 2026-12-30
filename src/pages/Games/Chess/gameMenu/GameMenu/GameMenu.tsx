import {FC, ReactNode, ToggleEvent} from 'react';
import {matchOn, not} from '@ryandur/sand';
import {Menu} from '@components/Menu';
import {unions} from '@components/unions';
import {CarriedLink} from '@navigation/carriedLink';
import {game, gameChange} from '@components/chess/game';
import {pieces} from '@components/chess/pieces';
import {usePlayer} from '@components/lichess';
import {useDraw} from '../../game';
import {useGameReading} from '../../game/gameReading';
import {openGameChange, useOpenGame} from '../../game/openGame';
import {chessPlaces, useMovesCard} from '../../chessAddress';
import {gameMenuCloseProps} from './gameMenuCloseProps';
import {gameMenuId} from './gameMenuId';
import {gameKind} from '../../gameKind';
import {MenuPick, menuChoices, useMenuChoice} from '../menuChoice';
import {useComputerGame} from '../../computerGameStart';
import './GameMenu.css';

const toggledTo = matchOn(['open', 'closed']);

export const GameMenu: FC = () => {
  const {kind, played, isResigning, dispatch} = useOpenGame();
  const reading = useGameReading();
  const draw = useDraw();
  const {whenSignedIn} = usePlayer();
  const {shown} = useMovesCard();
  const playedHere = gameKind.isPlayedHere(kind);
  const {asksFor} = useComputerGame();
  const {choice, dispatch: dispatchChoice} = useMenuChoice();
  const chooses = (chose: MenuPick) => (): void => dispatchChoice(menuChoices.chosen({chose}));
  const playsAgain = (): void => unions.someCaseOf(kind, {
    online: ({opponent, side, clock}): void => unions.someCaseOf(opponent, {
      computer: ({level}): void =>
        asksFor({level, color: side, clock}, said => dispatch(gameChange.explained({because: said})))
    }).orElse(undefined)
  }).orElse(undefined);
  const runs = (chose: MenuPick): void => unions.caseOf(chose, {
    claimsDraw: (): void => dispatch(gameChange.drawClaimed()),
    agreesDraw: (): void => dispatch(gameChange.drawAgreed()),
    resigns: (): void => dispatch(gameChange.resigned(played)),
    offersDraw: (): void => draw.offers(),
    resignsOnline: (): void => dispatch(openGameChange.resignationChosen()),
    playsAgain
  });
  const runsChoice = ({newState}: ToggleEvent<HTMLMenuElement>): void => {
    toggledTo(newState, {
      open: (): void => dispatchChoice(menuChoices.ran()),
      closed: (): void => {
        unions.someCaseOf(choice, {
          chosen: ({chose}): void => {
            dispatchChoice(menuChoices.ran());
            runs(chose);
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
      {playedHere && reading.canClaimDraw() && <li>
        <button {...gameMenuCloseProps} type="button" className="choosable" onClick={chooses({type: 'claimsDraw'})}>Claim
          a draw</button>
      </li>}
      {playedHere && not(reading.hasEnded()) && <>
        <li>
          <button {...gameMenuCloseProps} type="button" className="choosable"
            onClick={chooses({type: 'agreesDraw'})}>Agree a draw</button>
        </li>
        <li>
          <button {...gameMenuCloseProps} type="button" className="choosable"
            onClick={chooses({type: 'resigns'})}>{pieces.sideNamed(game.turn(played))} resigns</button>
        </li>
      </>}
      {draw.mayOffer && not(isResigning) && <li>
        <button {...gameMenuCloseProps} type="button" className="choosable" onClick={chooses({type: 'offersDraw'})}>Offer
          a draw</button>
      </li>}
      {not(playedHere || reading.hasEnded() || isResigning) && <li>
        <button {...gameMenuCloseProps} type="button" className="choosable" onClick={chooses({type: 'resignsOnline'})}>Resign</button>
      </li>}
      {reading.hasEnded() && unions.caseOf(kind, {
        local: ({clock}): ReactNode => <li>
          <CarriedLink className="choosable" to={chessPlaces.toNewGame(clock)}
            leaving={chessPlaces.namesDroppedAtBoard} replace={false}>Play again</CarriedLink>
        </li>,
        online: ({opponent}): ReactNode => unions.someCaseOf(opponent, {
          computer: (): ReactNode => whenSignedIn(() => <li>
            <button {...gameMenuCloseProps} type="button" className="choosable" onClick={chooses({type: 'playsAgain'})}>Play again</button>
          </li>)
        }).orElse('')
      })}
      <li>
        <CarriedLink className="choosable" to={chessPlaces.dashboard}
          leaving={chessPlaces.gameNames}>Back to the dashboard</CarriedLink>
      </li>
    </Menu>
  </>;
};
