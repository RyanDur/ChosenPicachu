import {FC} from 'react';
import {Item} from '@components/Menu';
import {unions} from '@components/unions';
import {game} from './model';
import {closesTheGameMenu} from './closesTheGameMenu';
import {menuChoices, useMenuChoice} from './menuChoice';
import {useChessGame} from './Context';
import {useComputerGame} from './starting';

export const PlayTheComputerAgain: FC = () => {
  const {kind, dispatch} = useChessGame();
  const {asksFor} = useComputerGame();
  const explains = (said: string): void => dispatch(game.explained({because: said}));
  const {dispatch: dispatchChoice} = useMenuChoice();

  const playsAgain = (): void => unions.someCaseOf(kind, {
    online: ({opponent, side, clock}): void => {
      unions.someCaseOf(opponent, {
        computer: ({level}): void => asksFor({level, color: side, clock}, explains)
      });
    }
  }).orElse(undefined);

  return <Item {...closesTheGameMenu} className="sub-title"
    onClick={() => dispatchChoice(menuChoices.chosen({runs: playsAgain}))}>Play again</Item>;
};
