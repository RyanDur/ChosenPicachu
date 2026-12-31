import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useStillGame} from '../../game/stillGame';
import '../../ChessStanding.css';

type BoardStandingProps = {readonly id: string};

export const BoardStanding: FC<BoardStandingProps> = ({id}) => {
  const {hasEnded, said, timeLeftSaid} = useStillGame();
  return hasEnded
    ? <p className="board-result paragraph bold" id={id}>{said}</p>
    : <p className="board-standing" id={id}>
      <span className="board-turn chess-standing club-marked caption">{said}</span>{
        has(timeLeftSaid) && <> <span
          className="board-time card club-outlined rounded-corners caption steady-figures">{timeLeftSaid}</span></>}
    </p>;
};
