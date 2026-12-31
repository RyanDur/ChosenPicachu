import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useDraw} from '../../game';
import {useWarning} from '../../game/notices';
import {DrawOffer} from '../DrawOffer';
import {useMovesCard} from '../../chessAddress';
import './MovesCardStandIn.css';

export const MovesCardStandIn: FC = () => {
  const {said: warned} = useWarning();
  const draw = useDraw();
  const {shown} = useMovesCard();
  return not(shown) && (has(warned) || draw.isOffered) && <section className="moves-card-stand-in card-stand-in">
    {has(warned) && <p className="paragraph muted-ink">{warned}</p>}
    <DrawOffer/>
  </section>;
};
