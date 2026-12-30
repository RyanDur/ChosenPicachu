import {FC} from 'react';
import {useGameReading} from '../../game/gameReading';
import {PlaybackControls} from '../PlaybackControls';
import './GameStepper.css';

export const GameStepper: FC = () => {
  const reading = useGameReading();
  return reading.hasEnded() && <fieldset className="game-stepper">
    <legend className="off-screen">Step through the game</legend>
    <PlaybackControls/>
  </fieldset>;
};
