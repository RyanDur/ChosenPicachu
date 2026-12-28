import {FC} from 'react';
import {signInDialogId, usePlayer} from './lichess';
import {useWhyNotOpened} from './useWhyNotOpened';

export const WhyNotOpened: FC = () => {
  const {said, waitsOnLichess} = useWhyNotOpened();
  const {whenSignedOut} = usePlayer();
  return waitsOnLichess
    ? <>
      <output className="paragraph bold">{said.orNull()}</output>
      {whenSignedOut(() => <button type="button" command="show-modal" commandfor={signInDialogId}
        className="board-link sign-in-to-open club-pressable">
        Sign in</button>)}
    </>
    : said.either(why => <p className="paragraph bold">{why}</p>, () => null);
};
