import {FC, useContext} from 'react';
import {Entry, Item, Menu} from '@components/Menu';
import {KeptSignIn} from './keptSignIn';
import {ThePlayer} from './thePlayer';
import './AccountMenu.css';

const menuId = 'lichess-account';

export const AccountMenu: FC<Pick<KeptSignIn, 'name' | 'kept'>> = ({name, kept}) => {
  const {signsOut, signsOutOfBoth} = useContext(ThePlayer);
  return <>
    <button type="button" popoverTarget={menuId} aria-label={`Account, ${name}`}
      className="player-seat path field hairline-outline paragraph bold attentive reachable">
      <span className="player-initial circular field-inverse-filled inverse-ink"
        data-initial={name.charAt(0).toUpperCase()} aria-hidden="true"/>
      <span className="ellipsis">{name}</span>
    </button>
    <Menu id={menuId} popover="auto" aria-label="Account" className="account-menu backdrop hairline-outline">
      <Entry className="account-said field paragraph">Signed in with Lichess as <strong className="bold">{name}</strong>, {kept
        ? 'and kept signed in on this computer.' : 'until this tab closes.'} Signing out cancels this site’s access to
        the account.</Entry>
      <Entry className="field"><Item className="paragraph bold" onClick={signsOut}>Sign out</Item></Entry>
      <Entry className="account-said field caption">This browser stays signed in at Lichess. On a shared computer, sign
        out there too. We sign you out here and take you to Lichess’s sign-out page. You press “Log out” there, and you
        stay on Lichess.</Entry>
      <Entry className="field"><Item className="paragraph bold"
        onClick={signsOutOfBoth}>Sign out, then go to Lichess</Item></Entry>
    </Menu>
  </>;
};
