import {ComponentProps, FC} from 'react';
import {Item} from '@components/Menu';
import {unions} from '@components/unions';
import {game} from './model';
import {useChessGame} from './Context';
import {useComputerGame} from './starting';

type PlayTheComputerAgainProps = Pick<ComponentProps<'button'>, 'commandfor' | 'command'> & {
  readonly chooses: (choice: () => void) => () => void;
};

export const PlayTheComputerAgain: FC<PlayTheComputerAgainProps> = ({chooses, ...closesItsMenu}) => {
  const {kind, dispatch} = useChessGame();
  const {asksFor} = useComputerGame();
  const explains = (said: string): void => dispatch(game.explained({because: said}));

  return <Item {...closesItsMenu} className="sub-title" onClick={chooses(() => {
    unions.someCaseOf(kind, {
      online: ({opponent, side, clock}): void => {
        unions.someCaseOf(opponent, {
          computer: ({level}): void => asksFor({level, color: side, clock}, explains)
        });
      }
    });
  })}>Play again</Item>;
};
