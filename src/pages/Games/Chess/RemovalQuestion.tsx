import {FC} from 'react';
import {removals, useRemoval} from './removal';
import './RemovalQuestion.css';

export const RemovalQuestion: FC = () => {
  const {removal, dispatch} = useRemoval();
  const refusals = removals.refusals(removal);
  return <form>
    <fieldset className="removal-question borderless">
      <legend className="removal-asked paragraph bold">Remove this game? It cannot be brought back.</legend>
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
