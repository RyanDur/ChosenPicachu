import {FC, PropsWithChildren} from 'react';
import {MenuPick, menuChoices, useMenuChoice} from '../menuChoice';
import {gameMenuCloseProps} from './gameMenuCloseProps';

export const MenuPickItem: FC<PropsWithChildren<{pick: MenuPick}>> = ({pick, children}) => {
  const {dispatch} = useMenuChoice();
  return <li>
    <button {...gameMenuCloseProps} type="button" className="choosable"
      onClick={() => dispatch(menuChoices.chosen({chose: pick}))}>{children}</button>
  </li>;
};
