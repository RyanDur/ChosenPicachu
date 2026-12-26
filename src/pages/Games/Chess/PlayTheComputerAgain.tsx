import {FC} from 'react';
import {Item} from '@components/Menu';
import {closesTheGameMenu} from './closesTheGameMenu';
import {menuChoices, useMenuChoice} from './menuChoice';

export const PlayTheComputerAgain: FC = () => {
  const {dispatch} = useMenuChoice();
  return <Item {...closesTheGameMenu} className="sub-title"
    onClick={() => dispatch(menuChoices.chosen({chose: {type: 'playsAgain'}}))}>Play again</Item>;
};
