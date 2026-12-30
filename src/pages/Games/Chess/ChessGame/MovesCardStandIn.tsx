import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useChessGame} from '../game';
import {DrawOffer} from './DrawOffer';
import {useMovesCard} from '../chessAddress';

export const MovesCardStandIn: FC = () => {
  const {warned, draw} = useChessGame();
  const {shown} = useMovesCard();
  return not(shown) && (has(warned) || draw.isOffered) && <section className="card-stand-in">
    {has(warned) && <p className="paragraph muted-ink">{warned}</p>}
    <DrawOffer/>
  </section>;
};
