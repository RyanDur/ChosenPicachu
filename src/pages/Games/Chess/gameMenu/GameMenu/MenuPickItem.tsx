import {FC, PropsWithChildren} from 'react';
import {MenuPick, menuChoices, useMenuChoice} from '../menuChoice';
import {gameMenuId} from './gameMenuId';

export const MenuPickItem: FC<PropsWithChildren<{pick: MenuPick}>> = ({pick, children}) => {
  const {dispatch} = useMenuChoice();
  return <li>
    <button type="button" popoverTarget={gameMenuId} popoverTargetAction="hide" className="choosable"
      onClick={() => dispatch(menuChoices.chosen({chose: pick}))}>{children}</button>
  </li>;
};
