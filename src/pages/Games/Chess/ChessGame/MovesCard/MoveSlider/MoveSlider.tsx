import {FC} from 'react';
import {useScoreSheet} from '../../../game/scoreSheet';
import {useOpenGame} from '../../../game/openGame';
import {useShownMove} from '../../../game/shownMove';
import {PlaybackControls} from '../../PlaybackControls';
import {tickScale} from './tickScale';
import './MoveSlider.css';

export const MoveSlider: FC = () => {
  const {played: {moves}} = useOpenGame();
  const {at: moveShown, slideTo} = useShownMove();
  const sheet = useScoreSheet();
  const last = moves.length;
  const {who, written, said} = sheet.after(moveShown);
  return <fieldset className="move-slider club-ruled-above">
    <legend className="off-screen">Go back through the game</legend>
    <p className="move-slider-shown" aria-hidden="true">
      <span className="move-slider-who paragraph muted-ink">{who}</span>
      <strong className="move-slider-written serif-heading">{written}</strong>
    </p>
    <input type="range" className="move-slider-range bare club-ticked borderless focus-ringed" aria-label="Move shown"
      aria-valuetext={said} min={0} max={last} step={1} value={moveShown}
      style={{'--moves-to-mark': Math.max(1, last), '--moves-per-tick': tickScale.movesApart(last)}}
      onChange={({currentTarget}) => slideTo(currentTarget.valueAsNumber)}/>
    <PlaybackControls/>
  </fieldset>;
};
