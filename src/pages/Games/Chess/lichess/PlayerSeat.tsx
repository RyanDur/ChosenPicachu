import {FC, SubmitEvent, useContext, useState} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {Modal, ModalOpener} from '@components/Modal';
import {useEnvironment} from '@environment';
import {ThePlayer} from './thePlayer';
import './PlayerSeat.css';

const dialogId = 'lichess-sign-in';

const headingId = 'lichess-sign-in-heading';

const SignInDialog: FC = () => {
  const {lichessDomain} = useEnvironment();
  const {leavesForLichess} = useContext(ThePlayer);
  const [blocked, setBlocked] = useState(false);
  const goOn = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    leavesForLichess(new FormData(event.currentTarget).has('keep')).onFailure(() => setBlocked(true));
  };
  return <Modal id={dialogId} aria-labelledby={headingId} className="sign-in-dialog backdrop veiled ink">
    <form className="sign-in-form" onSubmit={goOn}>
      <h2 id={headingId} className="sign-in-part field sub-title bold">Sign in</h2>
      <p className="sign-in-part field paragraph">Use your Lichess account. You type your password on Lichess, and
        this site never sees it.</p>
      <label className="sign-in-part sign-in-keep field paragraph reachable">
        <input type="checkbox" name="keep"/>Keep me signed in on this computer</label>
      <p className="sign-in-part field caption">Unticked, closing this tab signs you out of this site. Leave it unticked
        on a shared computer.</p>
      <button type="submit" className="sign-in-part path sub-title bold attentive inverse-filled borderless reachable">
        Continue with Lichess</button>
      <p className="sign-in-part sign-in-links field paragraph">
        <a className="signpost" href={`${lichessDomain}/signup`}>Create a Lichess account</a>
        <a className="signpost" href={`${lichessDomain}/password/reset`}>Forgot your password?</a>
      </p>
      <p className="sign-in-part field caption">Lichess will ask whether this site may play games for you.</p>
      <output className="sign-in-trouble paragraph alarm-ink">{blocked
        && 'This browser does not let this site keep anything, so it cannot sign you in.'}</output>
      <button type="button" className="sign-in-part path sub-title bold attentive field hairline-outline ink reachable"
        commandfor={dialogId} command="close">Cancel</button>
    </form>
  </Modal>;
};

export const PlayerSeat: FC = () => {
  const hydrated = useHydrated();
  const {name, signingIn} = useContext(ThePlayer);
  if (signingIn) return <output className="player-seat paragraph bold">Signing in…</output>;
  return name.map(player => <p className="player-seat paragraph bold">
    <span className="player-initial circular field-inverse-filled" aria-hidden="true">{player.charAt(0).toUpperCase()}</span>
    <span>{player}</span>
  </p>).orElse(<>
    <ModalOpener className="player-seat path field hairline-outline paragraph bold attentive reachable"
      modal={hydrated ? dialogId : undefined} inert={not(hydrated)}>Sign in</ModalOpener>
    {hydrated && <SignInDialog/>}
  </>);
};
