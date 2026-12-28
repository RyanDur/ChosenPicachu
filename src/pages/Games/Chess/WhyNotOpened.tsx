import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useKeptGames} from './kept';
import {signInDialogId, usePlayer} from './lichess';
import {useWhyNotOpened} from './useWhyNotOpened';

export const WhyNotOpened: FC = () => {
  const {said, waitsOnLichess} = useWhyNotOpened();
  const {blocked} = useKeptGames();
  const {whenSignedOut} = usePlayer();
  return waitsOnLichess
    ? <>
      <output className="paragraph bold">{said}</output>
      {whenSignedOut(() => <button type="button" command="show-modal" commandfor={signInDialogId}
        className="board-link sign-in-to-open club-pressable">
        Sign in</button>)}
    </>
    : not(blocked) && <p className="paragraph bold">{said}</p>;
};
