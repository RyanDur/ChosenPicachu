import {FC} from 'react';
import {useChessGame} from '../../game';
import {StepsAndPlay} from '../StepsAndPlay';
import './GameStepper.css';

export const GameStepper: FC = () => {
  const {reading} = useChessGame();
  return reading.hasEnded() && <fieldset className="step-through-the-game">
    <legend className="off-screen">Step through the game</legend>
    <StepsAndPlay/>
  </fieldset>;
};
