import {FC} from 'react';
import {ModalOpener} from '@components/Modal';
import {usePlayer} from '@components/lichess';
import {signInDialogId} from '../../seat';
import {useUnopenedGame} from './useUnopenedGame';

export const UnopenedGameNote: FC = () => {
  const {waitsOnLichess, whenSaid} = useUnopenedGame();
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
