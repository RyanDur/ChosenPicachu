import {DOMAttributes, FC, SubmitEvent} from 'react';
import {not} from '@ryandur/sand';
import {classes} from '@components';
import {Modal} from '@components/Modal';
import {usePlayer} from '@components/lichess';
import type {DepartureFailure} from '@components/lichess/signIn';
import {useEnvironment} from '@environment';
import {departures, useDeparture} from '../../departure';
import {signInKeepFailureText} from '../../signInKeepFailureText';
import './SignInDialog.css';

const headingId = 'lichess-sign-in-heading';

const notLeft: Record<DepartureFailure, string> = {
  ...signInKeepFailureText,
  insecure: 'Signing in needs a secure page, one whose address starts with https.'
};

type SignInDialogProps = {readonly id: string} & Pick<DOMAttributes<HTMLElement>, 'onFocus' | 'onBlur'>;

export const SignInDialog: FC<SignInDialogProps> = ({id, ...watched}) => {
  const {lichessDomain} = useEnvironment();
  const {leavesForLichess} = usePlayer();
  const {departure, dispatch} = useDeparture();
  const goOn = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    dispatch(departures.tried());
    leavesForLichess(new FormData(event.currentTarget).has('keep'))
      .onFailure(why => dispatch(departures.refused({why})));
  };
  return <Modal id={id} aria-labelledby={headingId}
    className="sign-in-dialog card field-inverse-outlined rounded-corners veiled ink"
    onClose={() => dispatch(departures.closed())}>
    <form className="sign-in-form" onSubmit={goOn} {...watched}>
      <h2 id={headingId} className="sub-title bold">Sign in</h2>
      <p className="paragraph">Signing in keeps your games and lets you play other people. Use your
        Lichess account. You type your password on Lichess, and this site never sees it.</p>
      <label className="sign-in-keep paragraph reachable">
        <input type="checkbox" name="keep"/>Keep me signed in on this computer</label>
      <p className="caption">Unticked, closing this tab signs you out of this site. Leave it
        unticked on a shared computer.</p>
      <fieldset className="sign-in-actions">
        <legend className="off-screen">Continue or cancel</legend>
        <button type="submit"
          className={classes.of('sign-in-button path sub-title bold attentive reachable',
            'inverse-filled field-inverse-outlined rounded-corners')}>
          Continue with Lichess</button>
        <p className="sign-in-links paragraph">
          <a className="signpost reachable" href={`${lichessDomain}/signup`}>Create a Lichess account</a>
          <a className="signpost reachable" href={`${lichessDomain}/password/reset`}>Forgot your password?</a>
        </p>
        {not(departures.isRefused(departure)) && <p className="caption">
          Lichess will ask whether this site may play games for you, read who you follow, and follow players for
          you.</p>}
        <output className="sign-in-trouble paragraph alarm-ink">{departures.said(departure, notLeft)}</output>
        <button type="button"
          className={classes.of('sign-in-button path sub-title bold attentive reachable',
            'card field-inverse-outlined rounded-corners ink')}
          commandfor={id} command="close">Cancel</button>
      </fieldset>
    </form>
  </Modal>;
};
