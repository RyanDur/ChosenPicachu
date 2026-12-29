import {FC} from 'react';
import {ModalOpener} from '@components/Modal';
import {signInDialogId, usePlayer} from '../lichess';
import {useOpenFailure} from './useOpenFailure';

export const OpenFailure: FC = () => {
  const {waitsOnLichess, whenSaid} = useOpenFailure();
  const {whenSignedOut} = usePlayer();
  return whenSaid(why => waitsOnLichess
    ? <>
      <output className="paragraph bold">{why}</output>
      {whenSignedOut(() => <ModalOpener commandfor={signInDialogId}
        className="board-link sign-in-to-open club-pressable">
        Sign in</ModalOpener>)}
    </>
    : <p className="paragraph bold">{why}</p>);
};
