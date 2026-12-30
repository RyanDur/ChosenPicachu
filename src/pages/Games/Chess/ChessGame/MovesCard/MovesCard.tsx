import {FC} from 'react';
import {has} from '@ryandur/sand';
import {MoveSlider} from './MoveSlider';
import {useDraw} from '../../game';
import {useGameReading} from '../../game/gameReading';
import {useWarning} from '../../game/notices';
import {useOpenGame} from '../../game/openGame';
import {useShownMove} from '../../game/shownMove';
import {DrawOffer} from '../DrawOffer';
import {GameMenu} from '../../gameMenu/GameMenu';
import {gameWords} from '../../gameWords';
import {MenuChoiceProvider} from '../../gameMenu/menuChoice';
import {MoveList} from './MoveList';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {kind, played, movesMadeHere} = useOpenGame();
  const {at: moveShown} = useShownMove();
  const reading = useGameReading();
  const {said: warned} = useWarning();
  const draw = useDraw();
  return <section className="moves-card card club-outlined rounded-corners"
    aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif-heading">Moves</span>{reading.hasEnded() &&
        <> <span className="paragraph muted-ink">{moveShown} of {played.moves.length}</span></>}</h3>
      <MenuChoiceProvider><GameMenu/></MenuChoiceProvider>
      <p className="moves-card-said paragraph muted-ink">{gameWords.said(kind, reading, draw.said)}</p>
      {has(warned) && <p className="moves-card-said paragraph muted-ink">{warned}</p>}
      <DrawOffer/>
    </header>
    <MoveList key={movesMadeHere}/>
    {reading.hasEnded() && <MoveSlider/>}
  </section>;
};
