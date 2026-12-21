import {FC} from 'react';
import {useStillGame} from './Context';
import {copyings, useCopying} from './copying';
import {gameSetUp} from './gameSetUp';
import {removals, useRemoval} from './removal';
import './RemovalQuestion.css';

export const RemovalQuestion: FC = () => {
  const {kind} = useStillGame();
  const {removal, dispatch} = useRemoval();
  const {dispatch: dispatchCopying} = useCopying();
  const keepsIt = (): void => {
    dispatchCopying(copyings.cleared());
    dispatch(removals.kept());
  };
  const refusals = removals.refusals(removal);
  return <form className="removal-asking">
    <fieldset className="removal-question borderless">
      <legend className="removal-asked paragraph bold">{gameSetUp.removalAsked(kind)}</legend>
      <button type="button" autoFocus onClick={keepsIt}
        className="board-link card hairline-outline rounded-corners paragraph attentive reachable">Keep it</button>
      <button type="submit"
        className="board-link club-pressable borderless rounded-corners paragraph bold reachable">Remove</button>
      <output className="removal-refused paragraph">
        {refusals > 0 && <span key={refusals}>This browser did not let this site remove the game.</span>}
      </output>
    </fieldset>
  </form>;
};
