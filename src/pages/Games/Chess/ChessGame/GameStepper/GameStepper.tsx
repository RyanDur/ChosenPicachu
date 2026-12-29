import {FC} from 'react';
import {useChessGame} from '../../game';
import {PlaybackControls} from '../PlaybackControls';
import './GameStepper.css';

export const GameStepper: FC = () => {
  const {reading} = useChessGame();
  return reading.hasEnded() && <fieldset className="step-through-the-game">
    <legend className="off-screen">Step through the game</legend>
    <PlaybackControls/>
  </fieldset>;
};
