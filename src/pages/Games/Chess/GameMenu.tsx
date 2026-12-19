import {FC, MouseEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {Entry, Item, Menu} from '@components/Menu';
import {game} from './model';
import {useChessGame} from './Context';
import {StartAgainQuestion} from './StartAgainQuestion';
import './GameMenu.css';

const menuId = 'chess-game-menu';

const questionId = 'chess-start-again';

const closesItsMenu = ({currentTarget: chosen}: MouseEvent<HTMLButtonElement>): void => {
  maybe(chosen.closest<HTMLElement>('[popover]')).map(menu => menu.hidePopover());
};

export const GameMenu: FC = () => {
  const {played, dispatch} = useChessGame();
  return <>
    <button type="button" className="chess-menu-opener card hairline-outline rounded-corners paragraph bold attentive reachable"
      popoverTarget={menuId}>Game<span className="chess-menu-arrow" aria-hidden="true">▾</span></button>
    <Menu id={menuId} tabIndex={-1} popover="auto" className="card rounded-corners lifted" aria-label="Game">
      <Entry>
        {game.underWay(played)
          ? <Item className="sub-title" commandfor={questionId} command="show-modal"
            onClick={closesItsMenu}>Start again</Item>
          : <Item className="sub-title" popoverTarget={menuId} popoverTargetAction="hide"
            onClick={() => dispatch(game.startedAgain())}>Start again</Item>}
      </Entry>
    </Menu>
    <StartAgainQuestion id={questionId}/>
  </>;
};
