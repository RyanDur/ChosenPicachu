import {FC} from 'react';
import {useChessGame} from '../../Context';
import {StepsAndPlay} from '../StepsAndPlay';
import './StepThroughTheGame.css';

export const StepThroughTheGame: FC = () => {
  const {reading} = useChessGame();
  return reading.hasEnded() && <fieldset className="step-through-the-game">
    <legend className="off-screen">Step through the game</legend>
    <StepsAndPlay/>
  </fieldset>;
};
