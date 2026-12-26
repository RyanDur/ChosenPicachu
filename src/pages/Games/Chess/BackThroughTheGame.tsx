import {FC} from 'react';
import {useChessGame} from './Context';
import {StepsAndPlay} from './StepsAndPlay';
import {tickScale} from './tickScale';
import './BackThroughTheGame.css';

export const BackThroughTheGame: FC = () => {
  const {played: {moves}, sheet, moveShown, slideTo, listOfMoves} = useChessGame();
  const last = moves.length;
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
      onChange={({currentTarget}) => {
        listOfMoves.follows();
        slideTo(currentTarget.valueAsNumber);
      }}/>
    <StepsAndPlay/>
  </fieldset>;
};
