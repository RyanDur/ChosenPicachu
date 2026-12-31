import {FC} from 'react';
import {not} from '@ryandur/sand';
import {game} from '@components/chess/game';
import {pieces} from '@components/chess/pieces';
import {useGameReading} from '../../game/gameReading';
import {useOpenGame} from '../../game/openGame';
import {MenuPickItem} from './MenuPickItem';

export const SharedBoardItems: FC = () => {
  const {played} = useOpenGame();
  const reading = useGameReading();
  return <>
    {reading.canClaimDraw() && <MenuPickItem pick={{type: 'claimsDraw'}}>Claim a draw</MenuPickItem>}
    {not(reading.hasEnded()) && <>
      <MenuPickItem pick={{type: 'agreesDraw'}}>Agree a draw</MenuPickItem>
      <MenuPickItem pick={{type: 'resigns'}}>{pieces.sideNamed(game.turn(played))} resigns</MenuPickItem>
    </>}
  </>;
};
