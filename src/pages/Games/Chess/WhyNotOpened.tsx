import {FC} from 'react';
import {signInDialogId, usePlayer} from './lichess';
import {useWhyNotOpened} from './useWhyNotOpened';

export const WhyNotOpened: FC = () => {
  const {said, waitsOnLichess} = useWhyNotOpened();
  const {whenSignedOut} = usePlayer();
  return waitsOnLichess
    ? <>
      <output className="paragraph bold">{said}</output>
      {whenSignedOut(() => <button type="button" command="show-modal" commandfor={signInDialogId}
        className="board-link sign-in-to-open club-pressable borderless rounded-corners paragraph bold reachable">
        Sign in</button>)}
    </>
    : <p className="paragraph bold">{said}</p>;
};
