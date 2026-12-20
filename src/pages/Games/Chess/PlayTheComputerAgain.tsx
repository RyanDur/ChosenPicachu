import {FC, MouseEvent, useEffect, useEffectEvent} from 'react';
import {Item} from '@components/Menu';
import {game, Side} from './model';
import {useChessGame} from './Context';
import {starts, useComputerGame} from './starting';

type PlayTheComputerAgainProps = {
  readonly level: number;
  readonly side: Side;
  readonly onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

export const PlayTheComputerAgain: FC<PlayTheComputerAgainProps> = ({level, side, onClick}) => {
  const {dispatch} = useChessGame();
  const {start, asksFor} = useComputerGame();
  const explains = useEffectEvent((because: string) => dispatch(game.explained(because)));

  useEffect(() => {
    starts.whyFailed(start).map(because => explains(because));
  }, [start]);

  return <Item className="sub-title" onClick={event => {
    onClick(event);
    asksFor({level, color: side});
  }}>Play again</Item>;
};
