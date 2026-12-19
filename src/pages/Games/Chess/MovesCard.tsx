import {FC, SyntheticEvent} from 'react';
import {has, maybe} from '@ryandur/sand';
import {usePagePaints} from '@page';
import {BackThroughTheGame} from './BackThroughTheGame';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import {movesInTheList} from './movesInTheList';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {played, movesWhenLastPlayedHere, reading, moveShown, heard, notKeptSaid} = useChessGame();
  const paints = usePagePaints();
  const followsTheStep = ({currentTarget: card, target}: SyntheticEvent<HTMLElement>): void => {
    maybe(target instanceof Element ? target.closest('.move-marker, .move-arrow') : undefined)
      .mBind(step => maybe(step instanceof HTMLInputElement || step instanceof HTMLButtonElement ? step : undefined))
      .map(({value}) =>
        paints.requestAnimationFrame(() => movesInTheList.bringsIntoView(card, Number(value))));
  };
  return <section className="moves-card card club-outlined rounded-corners" aria-labelledby="chess-moves-name"
    onClick={followsTheStep} onChange={followsTheStep}>
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif sub-title bold">Moves</span>{reading.hasEnded() &&
        <> <span className="paragraph muted-ink">{moveShown} of {played.moves.length}</span></>}</h3>
      <GameMenu/>
      <p className="moves-card-said paragraph muted-ink">{reading.said()}</p>
      {has(notKeptSaid) && <p className="moves-card-said paragraph muted-ink">{notKeptSaid}</p>}
      <output className="off-screen">{heard}</output>
    </header>
    <MovesSoFar key={movesWhenLastPlayedHere}/>
    {reading.hasEnded() && <BackThroughTheGame/>}
  </section>;
};
