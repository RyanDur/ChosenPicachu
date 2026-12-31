import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useDraw} from '../../game';
import {useGameReading} from '../../game/gameReading';
import {useOpenGame} from '../../game/openGame';
import {MenuPickItem} from './MenuPickItem';

export const LichessGameItems: FC = () => {
  const {isResigning} = useOpenGame();
  const reading = useGameReading();
  const draw = useDraw();
  return <>
    {draw.mayOffer && not(isResigning) && <MenuPickItem pick={{type: 'offersDraw'}}>Offer a draw</MenuPickItem>}
    {not(reading.hasEnded() || isResigning) && <MenuPickItem pick={{type: 'resignsOnline'}}>Resign</MenuPickItem>}
  </>;
};
