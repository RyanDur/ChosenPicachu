import {FC, MouseEvent} from 'react';
import {Item} from '@components/Menu';
import {unions} from '@components/unions';
import {game} from './model';
import {useChessGame} from './Context';
import {useComputerGame} from './starting';

type PlayTheComputerAgainProps = {
  readonly onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

export const PlayTheComputerAgain: FC<PlayTheComputerAgainProps> = ({onClick}) => {
  const {kind, dispatch} = useChessGame();
  const {asksFor} = useComputerGame();
  const explains = (said: string): void => dispatch(game.explained({because: said}));

  return <Item className="sub-title" onClick={event => {
    onClick(event);
    unions.someCaseOf(kind, {
      online: ({opponent, side, clock}): void => {
        unions.someCaseOf(opponent, {
          computer: ({level}): void => asksFor({level, color: side, clock}, explains)
        });
      }
    });
  }}>Play again</Item>;
};
