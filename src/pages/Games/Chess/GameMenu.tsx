import {FC, MouseEvent} from 'react';
import {maybe, not} from '@ryandur/sand';
import {Entry, Item, Menu} from '@components/Menu';
import {game, GameAction, pieces} from './model';
import {useChessGame} from './Context';
import {StartAgainQuestion} from './StartAgainQuestion';
import './GameMenu.css';

const menuId = 'chess-game-menu';

const questionId = 'chess-start-again';

const closesItsMenu = ({currentTarget: chosen}: MouseEvent<HTMLButtonElement>): void => {
  maybe(chosen.closest('[popover]'))
    .mBind(menu => maybe(menu instanceof HTMLElement ? menu : undefined))
    .map(menu => menu.hidePopover());
};

export const GameMenu: FC = () => {
  const {played, reading, dispatch} = useChessGame();
  const plays = (action: GameAction) => (event: MouseEvent<HTMLButtonElement>): void => {
    closesItsMenu(event);
    dispatch(action);
  };
  return <>
    <button type="button" className="chess-menu-opener card hairline-outline rounded-corners paragraph bold attentive reachable"
      popoverTarget={menuId}>Game<span className="chess-menu-arrow" aria-hidden="true">▾</span></button>
    <Menu id={menuId} tabIndex={-1} popover="auto" className="card rounded-corners lifted" aria-label="Game">
      {reading.canClaimADraw() && <Entry>
        <Item className="sub-title" onClick={plays(game.drawClaimed())}>Claim a draw</Item>
      </Entry>}
      {not(reading.hasEnded()) && <>
        <Entry>
          <Item className="sub-title" onClick={plays(game.drawAgreed())}>Agree a draw</Item>
        </Entry>
        <Entry>
          <Item className="sub-title"
            onClick={plays(game.resigned(played))}>{pieces.sideNamed(game.turn(played))} resigns</Item>
        </Entry>
      </>}
      <Entry>
        {reading.underWay()
          ? <Item className="sub-title" commandfor={questionId} command="show-modal"
            onClick={closesItsMenu}>Start again</Item>
          : <Item className="sub-title" onClick={plays(game.startedAgain())}>Start again</Item>}
      </Entry>
    </Menu>
    <StartAgainQuestion id={questionId}/>
  </>;
};
