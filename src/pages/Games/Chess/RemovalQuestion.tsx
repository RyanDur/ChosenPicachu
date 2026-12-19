import {FC, useId} from 'react';
import {removals, useRemoval} from './removal';
import './RemovalQuestion.css';

export const RemovalQuestion: FC = () => {
  const {removal, dispatch} = useRemoval();
  const warning = useId();
  const refusals = removals.refusals(removal);
  return <form>
    <fieldset className="removal-question borderless" aria-describedby={warning}>
      <legend className="off-screen">Remove this game?</legend>
      <p className="removal-asked paragraph bold">
        <span aria-hidden="true">Remove this game?</span> <span id={warning}>It cannot be brought back.</span>
      </p>
      <button type="button" autoFocus onClick={() => dispatch(removals.kept())}
        className="board-link card hairline-outline rounded-corners paragraph attentive reachable">Keep it</button>
      <button type="submit"
        className="board-link club-pressable borderless rounded-corners paragraph bold reachable">Remove</button>
      <output className="removal-refused paragraph">
        {refusals > 0 && <span key={refusals}>This browser did not let this site remove the game.</span>}
      </output>
    </fieldset>
  </form>;
};
