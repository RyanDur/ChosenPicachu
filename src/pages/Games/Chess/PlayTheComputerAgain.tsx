import {FC, MouseEvent, useEffect, useEffectEvent} from 'react';
import {Item} from '@components/Menu';
import {unions} from '@components/unions';
import {game} from './model';
import {useChessGame} from './Context';
import {starts, useComputerGame} from './starting';

type PlayTheComputerAgainProps = {
  readonly onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

export const PlayTheComputerAgain: FC<PlayTheComputerAgainProps> = ({onClick}) => {
  const {kind, dispatch} = useChessGame();
  const {start, asksFor} = useComputerGame();
  const explains = useEffectEvent((because: string) => dispatch(game.explained(because)));

  useEffect(() => {
    starts.whyFailed(start).map(because => explains(because));
  }, [start]);

  return <Item className="sub-title" onClick={event => {
    onClick(event);
    unions.someCaseOf(kind, 'type', {computer: ({level, side}): void => asksFor({level, color: side})});
  }}>Play again</Item>;
};
