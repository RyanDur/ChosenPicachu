import {DOMAttributes, FC, SubmitEvent, useState} from 'react';
import {empty} from '@ryandur/sand';
import {Modal} from '@components/Modal';
import {useEnvironment} from '@environment';
import {WhyNotLeft} from './roundTrip';
import {signInNotKept} from './signInNotKept';
import {usePlayer} from './usePlayer';
import './SignInDialog.css';

const headingId = 'lichess-sign-in-heading';

const said: Record<WhyNotLeft, string> = {
  ...signInNotKept,
  insecure: 'Signing in needs a secure page, one whose address starts with https.'
};

type SignInDialogProps = {readonly id: string} & Pick<DOMAttributes<HTMLElement>, 'onFocus' | 'onBlur'>;

export const SignInDialog: FC<SignInDialogProps> = ({id, ...watched}) => {
  const {lichessDomain} = useEnvironment();
  const {leavesForLichess} = usePlayer();
  const [whyNotLeft, setWhyNotLeft] = useState<WhyNotLeft>();
  const goOn = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setWhyNotLeft(undefined);
    leavesForLichess(new FormData(event.currentTarget).has('keep')).onFailure(setWhyNotLeft);
  };
  return <Modal id={id} aria-labelledby={headingId} className="sign-in-dialog backdrop veiled ink"
    onClose={() => setWhyNotLeft(undefined)}>
    <form className="sign-in-form" onSubmit={goOn} {...watched}>
      <h2 id={headingId} className="sign-in-part field sub-title bold">Sign in</h2>
      <p className="sign-in-part field paragraph">Use your Lichess account. You type your password on Lichess, and
        this site never sees it.</p>
      <label className="sign-in-part sign-in-keep field paragraph reachable">
        <input type="checkbox" name="keep"/>Keep me signed in on this computer</label>
      <p className="sign-in-part field caption">Unticked, you are signed in for this tab only. On a shared computer, leave
        it unticked and sign out when you are done.</p>
      <fieldset className="sign-in-actions">
        <legend className="off-screen">Continue or cancel</legend>
        <button type="submit" className="sign-in-part path sub-title bold attentive inverse-filled borderless reachable">
          Continue with Lichess</button>
        <p className="sign-in-part sign-in-links field paragraph">
          <a className="signpost reachable" href={`${lichessDomain}/signup`}>Create a Lichess account</a>
          <a className="signpost reachable" href={`${lichessDomain}/password/reset`}>Forgot your password?</a>
        </p>
        {empty(whyNotLeft) && <p className="sign-in-part field caption">
          Lichess will ask whether this site may play games for you.</p>}
        <output className="sign-in-trouble field paragraph alarm-ink">{whyNotLeft && said[whyNotLeft]}</output>
        <button type="button" className="sign-in-part path sub-title bold attentive field hairline-outline ink reachable"
          commandfor={id} command="close">Cancel</button>
      </fieldset>
    </form>
  </Modal>;
};
