import {FC, SyntheticEvent, useEffect, useState} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {usePagePaints} from '@page';
import {BackThroughTheGame} from './BackThroughTheGame';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import {movesCardId} from './movesCardId';
import {movesInTheList} from './movesInTheList';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {played, movesWhenLastPlayedHere, reading, moveShown, playing, notKeptSaid} = useChessGame();
  const paints = usePagePaints();
  const [cardPlaying, setCardPlaying] = useState<Element>();
  if (cardPlaying && not(playing)) setCardPlaying(undefined);

  useEffect(() => {
    maybe(cardPlaying).map(card => movesInTheList.bringsIntoView(card, moveShown));
  }, [cardPlaying, moveShown]);

  const followsTheStep = ({currentTarget: card, target}: SyntheticEvent<HTMLElement>): void => {
    const pressed = maybe(target instanceof Element ? target : undefined);
    pressed.mBind(within => maybe(within.closest('.play-through')))
      .map(() => not(playing) && setCardPlaying(card));
    pressed.mBind(within => maybe(within.closest('.move-slider, .move-arrow')))
      .mBind(control =>
        maybe(control instanceof HTMLInputElement || control instanceof HTMLButtonElement ? control : undefined))
      .map(({value}) =>
        paints.requestAnimationFrame(() => movesInTheList.bringsIntoView(card, Number(value))));
  };
  return <section id={movesCardId} className="moves-card card club-outlined rounded-corners"
    aria-labelledby="chess-moves-name" onClick={followsTheStep} onChange={followsTheStep}>
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif sub-title bold">Moves</span>{reading.hasEnded() &&
        <> <span className="paragraph muted-ink">{moveShown} of {played.moves.length}</span></>}</h3>
      <GameMenu/>
      <p className="moves-card-said paragraph muted-ink">{reading.said()}</p>
      {has(notKeptSaid) && <p className="moves-card-said paragraph muted-ink">{notKeptSaid}</p>}
    </header>
    <MovesSoFar key={movesWhenLastPlayedHere}/>
    {reading.hasEnded() && <BackThroughTheGame/>}
  </section>;
};
