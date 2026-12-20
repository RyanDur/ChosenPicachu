import {DOMAttributes, FC, SubmitEvent} from 'react';
import {not} from '@ryandur/sand';
import {Modal} from '@components/Modal';
import {useEnvironment} from '@environment';
import {leavings, useLeaving} from './leaving';
import {WhyNotLeft} from './roundTrip';
import {signInNotKept} from './signInNotKept';
import {usePlayer} from './usePlayer';
import './SignInDialog.css';

const headingId = 'lichess-sign-in-heading';

const notLeft: Record<WhyNotLeft, string> = {
  ...signInNotKept,
  insecure: 'Signing in needs a secure page, one whose address starts with https.'
};

type SignInDialogProps = {readonly id: string} & Pick<DOMAttributes<HTMLElement>, 'onFocus' | 'onBlur'>;

export const SignInDialog: FC<SignInDialogProps> = ({id, ...watched}) => {
  const {lichessDomain} = useEnvironment();
  const {leavesForLichess} = usePlayer();
  const {leaving, dispatch} = useLeaving();
  const goOn = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    dispatch(leavings.tried());
    leavesForLichess(new FormData(event.currentTarget).has('keep'))
      .onFailure(why => dispatch(leavings.refused(why)));
  };
  return <Modal id={id} aria-labelledby={headingId} className="sign-in-dialog backdrop veiled ink"
    onClose={() => dispatch(leavings.closed())}>
    <form className="sign-in-form" onSubmit={goOn} {...watched}>
      <h2 id={headingId} className="sign-in-part field sub-title bold">Sign in</h2>
      <p className="sign-in-part field paragraph">Signing in keeps your games and lets you play other people. Use your
        Lichess account. You type your password on Lichess, and this site never sees it.</p>
      <label className="sign-in-part sign-in-keep field paragraph reachable">
        <input type="checkbox" name="keep"/>Keep me signed in on this computer</label>
      <p className="sign-in-part field caption">Unticked, closing this tab signs you out of this site. Leave it
        unticked on a shared computer.</p>
      <fieldset className="sign-in-actions">
        <legend className="off-screen">Continue or cancel</legend>
        <button type="submit" className="sign-in-part path sub-title bold attentive inverse-filled borderless reachable">
          Continue with Lichess</button>
        <p className="sign-in-part sign-in-links field paragraph">
          <a className="signpost reachable" href={`${lichessDomain}/signup`}>Create a Lichess account</a>
          <a className="signpost reachable" href={`${lichessDomain}/password/reset`}>Forgot your password?</a>
        </p>
        {not(leavings.isRefused(leaving)) && <p className="sign-in-part field caption">
          Lichess will ask whether this site may play games for you and read who you follow.</p>}
        <output className="sign-in-trouble field paragraph alarm-ink">{leavings.said(leaving, notLeft)}</output>
        <button type="button" className="sign-in-part path sub-title bold attentive field hairline-outline ink reachable"
          commandfor={id} command="close">Cancel</button>
      </fieldset>
    </form>
  </Modal>;
};
