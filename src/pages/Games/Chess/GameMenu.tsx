import {FC, MouseEvent, PropsWithChildren} from 'react';
import {maybe, not} from '@ryandur/sand';
import {Entry, Item, Menu} from '@components/Menu';
import {game, GameAction, pieces} from './model';
import {useChessGame} from './Context';
import {StartAgainQuestion} from './StartAgainQuestion';
import './GameMenu.css';

const menuId = 'chess-game-menu';

const questionId = 'chess-start-again';

const closesItsMenu = ({currentTarget: chosen}: MouseEvent<HTMLButtonElement>): void => {
  maybe(chosen.closest<HTMLElement>('[popover]')).map(menu => menu.hidePopover());
};

const ItemThatPlays: FC<PropsWithChildren<{action: GameAction}>> = ({action, children}) => {
  const {dispatch} = useChessGame();
  return <Item className="sub-title" onClick={event => {
    closesItsMenu(event);
    dispatch(action);
  }}>{children}</Item>;
};

export const GameMenu: FC = () => {
  const {played} = useChessGame();
  return <>
    <button type="button" className="chess-menu-opener card hairline-outline rounded-corners paragraph bold attentive reachable"
      popoverTarget={menuId}>Game<span className="chess-menu-arrow" aria-hidden="true">▾</span></button>
    <Menu id={menuId} tabIndex={-1} popover="auto" className="card rounded-corners lifted" aria-label="Game">
      {not(game.hasEnded(played)) && <>
        <Entry>
          <ItemThatPlays action={game.drawAgreed()}>Agree a draw</ItemThatPlays>
        </Entry>
        <Entry>
          <ItemThatPlays action={game.resigned(played)}>{pieces.sideNamed(game.turn(played))} resigns</ItemThatPlays>
        </Entry>
      </>}
      <Entry>
        {game.underWay(played)
          ? <Item className="sub-title" commandfor={questionId} command="show-modal"
            onClick={closesItsMenu}>Start again</Item>
          : <ItemThatPlays action={game.startedAgain()}>Start again</ItemThatPlays>}
      </Entry>
    </Menu>
    <StartAgainQuestion id={questionId}/>
  </>;
};
