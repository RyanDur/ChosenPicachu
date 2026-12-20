import {FC, MouseEvent, ReactNode} from 'react';
import {maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {Entry, Item, itemLinkLook, Menu} from '@components/Menu';
import {unions} from '@components/unions';
import {CarriedLink} from '@navigation/carried-link';
import {game, GameAction, pieces} from './model';
import {useChessGame} from './Context';
import {chessPlaces} from './chessPlaces';
import {gameMenuId} from './gameMenuId';
import {gameSetUp} from './gameSetUp';
import {usePlayer} from './lichess';
import {PlayTheComputerAgain} from './PlayTheComputerAgain';
import {useMovesCard} from './useMovesCard';
import './GameMenu.css';

const linkLook = classes.of(itemLinkLook, 'sub-title');

const closesItsMenu = ({currentTarget: chosen}: MouseEvent<HTMLButtonElement>): void => {
  maybe(chosen.closest('[popover]'))
    .mBind(menu => maybe(menu instanceof HTMLElement ? menu : undefined))
    .map(menu => menu.hidePopover());
};

export const GameMenu: FC = () => {
  const {kind, played, reading, isResigning, resigns, draw, dispatch} = useChessGame();
  const {whenSignedIn} = usePlayer();
  const {shown} = useMovesCard();
  const playedHere = gameSetUp.isPlayedHere(kind);
  const chooses = (chosen: () => void) => (event: MouseEvent<HTMLButtonElement>): void => {
    closesItsMenu(event);
    chosen();
  };
  const plays = (action: GameAction) => chooses(() => dispatch(action));
  return <>
    <button type="button" className="chess-menu-opener card hairline-outline rounded-corners paragraph bold attentive reachable"
      popoverTarget={gameMenuId}>Game<span className="chess-menu-arrow" aria-hidden="true">▾</span></button>
    <Menu key={shown ? 'shown' : 'hidden'} id={gameMenuId} tabIndex={-1} popover="auto"
      className="card rounded-corners lifted" aria-label="Game">
      {playedHere && reading.canClaimADraw() && <Entry>
        <Item className="sub-title" onClick={plays(game.drawClaimed())}>Claim a draw</Item>
      </Entry>}
      {playedHere && not(reading.hasEnded()) && <>
        <Entry>
          <Item className="sub-title" onClick={plays(game.drawAgreed())}>Agree a draw</Item>
        </Entry>
        <Entry>
          <Item className="sub-title"
            onClick={plays(game.resigned(played))}>{pieces.sideNamed(game.turn(played))} resigns</Item>
        </Entry>
      </>}
      {draw.mayOffer && not(isResigning) && <Entry>
        <Item className="sub-title" onClick={chooses(draw.offers)}>Offer a draw</Item>
      </Entry>}
      {not(playedHere || reading.hasEnded() || isResigning) && <Entry>
        <Item className="sub-title" onClick={chooses(resigns)}>Resign</Item>
      </Entry>}
      {reading.hasEnded() && unions.caseOf(kind, 'type', {
        local: ({clock}): ReactNode => <Entry>
          <CarriedLink className={linkLook} to={chessPlaces.toNewGame(clock)}
            leaving={chessPlaces.leftAtTheBoard} replace={false}>Play again</CarriedLink>
        </Entry>,
        online: ({opponent}): ReactNode => unions.someCaseOf(opponent, 'type', {
          computer: (): ReactNode => whenSignedIn(() => <Entry>
            <PlayTheComputerAgain onClick={closesItsMenu}/>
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
