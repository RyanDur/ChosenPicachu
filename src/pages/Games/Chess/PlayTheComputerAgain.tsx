import {FC, MouseEvent} from 'react';
import {Item} from '@components/Menu';
import {Clock} from './clock';
import {game, Side} from './model';
import {useChessGame} from './Context';
import {useComputerGame} from './starting';

type PlayTheComputerAgainProps = {
  readonly level: number;
  readonly color: Side;
  readonly clock?: Clock;
  readonly onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

export const PlayTheComputerAgain: FC<PlayTheComputerAgainProps> = ({level, color, clock, onClick}) => {
  const {dispatch} = useChessGame();
  const {asksFor} = useComputerGame();

  return <Item className="sub-title" onClick={event => {
    onClick(event);
    asksFor({level, color, clock}, said => dispatch(game.explained(said)));
  }}>Play again</Item>;
};
