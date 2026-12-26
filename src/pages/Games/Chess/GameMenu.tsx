import {FC, ReactNode, ToggleEvent} from 'react';
import {matchOn, not} from '@ryandur/sand';
import {classes} from '@components';
import {Entry, Item, itemLinkLook, Menu} from '@components/Menu';
import {unions} from '@components/unions';
import {CarriedLink} from '@navigation/carried-link';
import {game, pieces} from './model';
import {useChessGame} from './Context';
import {chessPlaces} from './chessPlaces';
import {closesTheGameMenu} from './closesTheGameMenu';
import {gameMenuId} from './gameMenuId';
import {gameSetUp} from './gameSetUp';
import {Chosen, menuChoices, useMenuChoice} from './menuChoice';
import {usePlayer} from './lichess';
import {useComputerGame} from './starting';
import {useMovesCard} from './useMovesCard';
import './GameMenu.css';

const linkLook = classes.of(itemLinkLook, 'sub-title');

const toggledTo = matchOn(['open', 'closed']);

export const GameMenu: FC = () => {
  const {kind, played, reading, isResigning, resigns, draw, dispatch} = useChessGame();
  const {whenSignedIn} = usePlayer();
  const {shown} = useMovesCard();
  const playedHere = gameSetUp.isPlayedHere(kind);
  const {asksFor} = useComputerGame();
  const {choice, dispatch: dispatchChoice} = useMenuChoice();
  const chooses = (chose: Chosen) => (): void => dispatchChoice(menuChoices.chosen({chose}));
  const playsAgain = (): void => unions.someCaseOf(kind, {
    online: ({opponent, side, clock}): void => unions.someCaseOf(opponent, {
      computer: ({level}): void =>
        asksFor({level, color: side, clock}, said => dispatch(game.explained({because: said})))
    }).orElse(undefined)
  }).orElse(undefined);
  const runs = (chose: Chosen): void => unions.caseOf(chose, {
    claimsADraw: (): void => dispatch(game.drawClaimed()),
    agreesADraw: (): void => dispatch(game.drawAgreed()),
    resigns: (): void => dispatch(game.resigned(played)),
    offersADraw: (): void => draw.offers(),
    resignsOnline: (): void => resigns(),
    playsAgain
  });
  const runsTheChoice = ({newState}: ToggleEvent<HTMLMenuElement>): void => {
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
    <button type="button" className="chess-menu-opener card hairline-outline rounded-corners paragraph bold attentive reachable"
      popoverTarget={gameMenuId}>Game<span className="chess-menu-arrow" aria-hidden="true">▾</span></button>
    <Menu key={shown ? 'shown' : 'hidden'} id={gameMenuId} tabIndex={-1} popover="auto"
      className="card rounded-corners lifted" aria-label="Game" onToggle={runsTheChoice}>
      {playedHere && reading.canClaimADraw() && <Entry>
        <Item {...closesTheGameMenu} className="sub-title" onClick={chooses({type: 'claimsADraw'})}>Claim a draw</Item>
      </Entry>}
      {playedHere && not(reading.hasEnded()) && <>
        <Entry>
          <Item {...closesTheGameMenu} className="sub-title"
            onClick={chooses({type: 'agreesADraw'})}>Agree a draw</Item>
        </Entry>
        <Entry>
          <Item {...closesTheGameMenu} className="sub-title"
            onClick={chooses({type: 'resigns'})}>{pieces.sideNamed(game.turn(played))} resigns</Item>
        </Entry>
      </>}
      {draw.mayOffer && not(isResigning) && <Entry>
        <Item {...closesTheGameMenu} className="sub-title" onClick={chooses({type: 'offersADraw'})}>Offer a draw</Item>
      </Entry>}
      {not(playedHere || reading.hasEnded() || isResigning) && <Entry>
        <Item {...closesTheGameMenu} className="sub-title" onClick={chooses({type: 'resignsOnline'})}>Resign</Item>
      </Entry>}
      {reading.hasEnded() && unions.caseOf(kind, {
        local: ({clock}): ReactNode => <Entry>
          <CarriedLink className={linkLook} to={chessPlaces.toNewGame(clock)}
            leaving={chessPlaces.leftAtTheBoard} replace={false}>Play again</CarriedLink>
        </Entry>,
        online: ({opponent}): ReactNode => unions.someCaseOf(opponent, {
          computer: (): ReactNode => whenSignedIn(() => <Entry>
            <Item {...closesTheGameMenu} className="sub-title" onClick={chooses({type: 'playsAgain'})}>Play again</Item>
          </Entry>)
        }).orElse('')
      })}
      <Entry>
        <CarriedLink className={linkLook} to={chessPlaces.dashboard}
          leaving={chessPlaces.gameNames}>Back to the dashboard</CarriedLink>
      </Entry>
    </Menu>
  </>;
};
