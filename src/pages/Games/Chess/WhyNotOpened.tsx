import {FC} from 'react';
import {signInDialogId, usePlayer} from './lichess';
import {useWhyNotOpened} from './useWhyNotOpened';

export const WhyNotOpened: FC = () => {
  const {waitsOnLichess, whenSaid} = useWhyNotOpened();
  const {whenSignedOut} = usePlayer();
  return whenSaid(why => waitsOnLichess
    ? <>
      <output className="paragraph bold">{why}</output>
      {whenSignedOut(() => <button type="button" command="show-modal" commandfor={signInDialogId}
        className="board-link sign-in-to-open club-pressable">
        Sign in</button>)}
    </>
    : <p className="paragraph bold">{why}</p>);
};
