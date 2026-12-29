import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useChessGame} from '../Context';
import {DrawOffer} from './DrawOffer';
import {useMovesCard} from '../useMovesCard';

export const CardStandIn: FC = () => {
  const {warned, draw} = useChessGame();
  const {shown} = useMovesCard();
  return not(shown) && (has(warned) || draw.isOffered) && <section className="card-stand-in">
    {has(warned) && <p className="paragraph muted-ink">{warned}</p>}
    <DrawOffer/>
  </section>;
};
