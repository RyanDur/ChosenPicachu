import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useOpenGame} from '../../game/openGame';
import {useShownMove} from '../../game/shownMove';
import './PlaybackControls.css';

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

const playDrawn = 'M8 5l11 7-11 7z';
const stopDrawn = 'M7 7h10v10H7z';

export const PlaybackControls: FC = () => {
  const {played: {moves}} = useOpenGame();
  const {at: moveShown, goTo, playing, playOrStop} = useShownMove();
  const last = moves.length;
  const playThrough = moveShown === last ? 'Play it through from the start' : 'Play it through from here';
  return <>
    {arrows.map(({name, title, to, drawn}) => {
      const destination = to(moveShown, last);
      return <button key={name} type="button" aria-label={name} title={title}
        className="move-arrow card club-outlined club-dimmable rounded-corners attentive reachable"
        aria-disabled={destination === moveShown && not(playing)} onClick={() => goTo(destination)}>
        <svg className="step-drawn club-stroked" viewBox="0 0 24 24" aria-hidden="true"><path d={drawn}/></svg>
      </button>;
    })}
    {has(moves) && <button type="button" onClick={playOrStop}
      className="play-through club-field attentive">
      <svg className="step-drawn club-stroked" viewBox="0 0 24 24" aria-hidden="true">
        <path d={playing ? stopDrawn : playDrawn}/>
      </svg>
      {playing ? 'Stop' : playThrough}
    </button>}
  </>;
};
