import {FC} from 'react';
import {Modal} from '@components/Modal';
import {game} from './model';
import {useChessGame} from './Context';
import {chessQuestionLook} from './chessQuestionLook';
import './StartAgainQuestion.css';

export const StartAgainQuestion: FC<{id: string}> = ({id}) => {
  const {dispatch} = useChessGame();
  const [asked, cost] = [`${id}-asked`, `${id}-cost`];
  return <Modal id={id} className={chessQuestionLook} aria-labelledby={asked} aria-describedby={cost}>
    <h2 className="serif sub-title bold" id={asked}>Start again?</h2>
    <p className="paragraph muted-ink" id={cost}>The board goes back to the start. This game is not kept.</p>
    <fieldset className="chess-answers borderless">
      <legend className="off-screen">Keep playing or start again</legend>
      <button type="button" className="chess-answer card hairline-outline rounded-corners paragraph attentive reachable"
        commandfor={id} command="close">Keep playing</button>
      <button type="button" className="chess-answer club-pressable borderless rounded-corners paragraph bold reachable"
        commandfor={id} command="close" onClick={() => dispatch(game.startedAgain())}>Start again</button>
    </fieldset>
  </Modal>;
};
