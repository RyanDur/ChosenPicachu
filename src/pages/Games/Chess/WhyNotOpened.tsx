import {FC} from 'react';
import {ModalOpener} from '@components/Modal';
import {signInDialogId, usePlayer} from './lichess';
import {useWhyNotOpened} from './useWhyNotOpened';

export const WhyNotOpened: FC = () => {
  const {said, waitsOnLichess} = useWhyNotOpened();
  const {whenSignedOut} = usePlayer();
  return waitsOnLichess
    ? <>
      <output className="paragraph bold">{said}</output>
      {whenSignedOut(() => <ModalOpener modal={signInDialogId}
        className="board-link sign-in-to-open club-pressable borderless rounded-corners paragraph bold reachable">
        Sign in</ModalOpener>)}
    </>
    : <p className="paragraph bold">{said}</p>;
};
