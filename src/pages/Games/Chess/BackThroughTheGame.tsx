import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useChessGame} from './Context';
import {tickScale} from './tickScale';
import './BackThroughTheGame.css';

type Arrow = {
  readonly name: string;
  readonly title: string;
  readonly to: (at: number, last: number) => number;
  readonly drawn: string;
};

const arrows: readonly Arrow[] = [
  {name: 'To the start of the game', title: 'To the start', to: () => 0, drawn: 'M6 5v14M18 6l-8 6 8 6'},
  {name: 'Back one move', title: 'Back one move', to: at => Math.max(0, at - 1), drawn: 'M15 6l-8 6 8 6'},
  {name: 'Forward one move', title: 'Forward one move', to: (at, last) => Math.min(last, at + 1), drawn: 'M9 6l8 6-8 6'},
  {name: 'To the end of the game', title: 'To the end', to: (_at, last) => last, drawn: 'M18 5v14M6 6l8 6-8 6'}
];

export const BackThroughTheGame: FC = () => {
  const {played: {moves}, sheet, moveShown, goTo, slideTo, playing, playOrStop} = useChessGame();
  const last = moves.length;
  const playThrough = moveShown === last ? 'Play it through from the start' : 'Play it through from here';
  const {who, written, said} = sheet.after(moveShown);
  return <fieldset className="back-through-the-game club-ruled-above">
    <legend className="off-screen">Go back through the game</legend>
    <p className="back-through-move" aria-hidden="true">
      <span className="back-through-who paragraph muted-ink">{who}</span>
      <strong className="back-through-written serif sub-title bold">{written}</strong>
    </p>
    <input type="range" className="move-slider bare club-ticked borderless focus-ringed" aria-label="Move shown"
      aria-valuetext={said} min={0} max={last} step={1} value={moveShown}
      style={{'--moves-to-mark': Math.max(1, last), '--moves-per-tick': tickScale.movesPerTick(last)}}
      onChange={({currentTarget}) => slideTo(currentTarget.valueAsNumber)}/>
    {arrows.map(({name, title, to, drawn}) => {
      const destination = to(moveShown, last);
      return <button key={name} type="button" value={destination} aria-label={name} title={title}
        className="move-arrow card club-outlined club-dimmable rounded-corners attentive reachable"
        aria-disabled={destination === moveShown && not(playing)} onClick={() => goTo(destination)}>
        <svg className="move-arrow-drawn club-stroked" viewBox="0 0 24 24" aria-hidden="true"><path d={drawn}/></svg>
      </button>;
    })}
    {has(moves) && <button type="button" onClick={playOrStop}
      className="play-through club-linked unfilled borderless rounded-corners paragraph attentive reachable">
      {playing ? 'Stop' : playThrough}
    </button>}
  </fieldset>;
};
