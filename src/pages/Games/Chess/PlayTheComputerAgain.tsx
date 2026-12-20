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
  const explains = (because: string): void => dispatch(game.explained(because));

  return <Item className="sub-title" onClick={event => {
    onClick(event);
    unions.someCaseOf(kind, 'type', {
      computer: ({level, side, clock}): void => asksFor({level, color: side, clock}, explains)
    });
  }}>Play again</Item>;
};
