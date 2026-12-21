import {FC, ReactNode, useReducer} from 'react';
import {FancyDateInput, FancyInput, FancyTextarea} from '../FancyFormElements';
import {classes, PropsWithClassName, useHydrated} from '@components';
import {unions} from '@components/unions';
import {User} from '../profile';
import {draftActions} from './draftActions';
import {AddressFields} from './AddressFields';
import {drafts} from './drafts';
import {draftContexts} from './draftContexts';
import {avatars} from './avatars';
import {CarriedLink} from '@navigation/carried-link';
import {isValid, parse} from 'date-fns';
import {Maybe, maybe, not, some} from '@ryandur/sand';
import {Opened, openings} from '../openings';
import {useUsersDispatch} from '../useUsersDispatch';
import {usersActions} from '../usersActions';
import {useOpened} from '../useOpened';
import {useUsersSelector} from '../useUsersSelector';
import {usersSelectors} from '../usersSelectors';
import './UserInformation.css';

const FormButtons: FC = () => {
  const open = useOpened();
  const hydrated = useHydrated();
  const addWaits = useUsersSelector(usersSelectors.addWaits);
  const resetButton = <button type="reset" className="reset button secondary" disabled={not(hydrated)}>Reset</button>;
  return unions.caseOf(open, {
    adding: (): ReactNode => <>
      {resetButton}
      <button type="submit" className="submit button primary" disabled={not(hydrated)}
        aria-disabled={addWaits}>Add</button>
    </>,
    viewing: ({user}): ReactNode =>
      <CarriedLink to={openings.at(user.id, 'edit')} className="edit button secondary">Edit</CarriedLink>,
    editing: ({user}): ReactNode => <>
      {resetButton}
      <CarriedLink to={openings.at(user.id, 'view')} className="cancel button secondary">Cancel</CarriedLink>
      <button type="submit" className="submit button primary" disabled={not(hydrated)}>Update</button>
    </>
  });
};

const shown = (open: Opened): Maybe<User> => open.type === 'adding' ? maybe(open.copying) : some(open.user);

const draftKey = (open: Opened): string => `${open.type}:${shown(open).map(({id}) => id).orElse('')}`;

export const UserInformation: FC<PropsWithClassName> = ({className}) =>
  <Draft key={draftKey(useOpened())} className={className}/>;

const Draft: FC<PropsWithClassName> = ({className}) => {
  const open = useOpened();
  const usersDispatch = useUsersDispatch();
  const hydrated = useHydrated();
  const confirmedAdds = useUsersSelector(usersSelectors.confirmedAdds);
  const addWaits = useUsersSelector(usersSelectors.addWaits);
  const [draft, dispatch] = useReducer(drafts.reduce, shown(open),
    started => drafts.of(started.either(user => user, () => drafts.newUser(avatars.first))));
  const user = drafts.userIn(draft);
  const readOnly = open.type === 'viewing';
  const required = not(readOnly);

  const reset = () =>
    dispatch(draftActions.formReset({user: shown(open).either(user => user, () => drafts.newUser(avatars.drawn()))}));

  if (drafts.sentAddConfirmed(draft, confirmedAdds)) reset();

  return <draftContexts.State.Provider value={{draft, dispatch}}><form aria-labelledby="form-title"
    className={classes.of('user-information', className)}
    onSubmit={event => {
      event.preventDefault();

      if (open.type === 'editing') {
        usersDispatch(usersActions.userUpdated({...open.user, ...user}));
        return;
      }

      if (addWaits) return;
      dispatch(draftActions.addSent({confirmedAdds}));
      usersDispatch(usersActions.userAdded({user}));
    }}
    onReset={() => reset()}>
    <h2 id="form-title" className="form-title title bold">User Information</h2>
    <FancyInput className="first-name" required={required}
      value={user.person.firstName} readOnly={readOnly}
      onChange={event => dispatch(draftActions.firstNameEdited({firstName: event.currentTarget.value}))}>
      First Name
    </FancyInput>
    <FancyInput className="last-name" required={required}
      value={user.person.lastName} readOnly={readOnly}
      onChange={event => dispatch(draftActions.lastNameEdited({lastName: event.currentTarget.value}))}>
      Last Name
    </FancyInput>
    <FancyInput className="email" value={user.person.email}
      type="email" readOnly={readOnly}
      onChange={event => dispatch(draftActions.emailEdited({email: event.currentTarget.value}))}>
      Email
    </FancyInput>
    <FancyDateInput className="date-of-birth" value={user.person.dateOfBirth}
      readOnly={readOnly} required={required}
      onChange={event => {
        const born = parse(event.currentTarget.value, 'yyyy-MM-dd', new Date());
        dispatch(draftActions.dateOfBirthEdited({dateOfBirth: isValid(born) ? born : undefined}));
      }}>
      Date Of Birth
    </FancyDateInput>

    <button type="button"
      aria-label="Draw a new avatar"
      className="avatar borderless rounded-corners accent raisable"
      disabled={readOnly || not(hydrated)}
      onClick={() => dispatch(draftActions.avatarDrawn({avatar: avatars.drawn()}))}>
      <img className="portrait" src={user.avatar} width="264" height="280" fetchPriority="high" alt="avatar"/>
    </button>
    <output className="off-screen"
      aria-label="avatar report">{drafts.avatarReport(draft)}</output>

    <AddressFields name="home" legend="Home Address" className="home-address"/>

    <AddressFields name="work" legend="Work Address" className="work-address">
      {not(readOnly) && <label className="same-as-home paragraph pill-cornered attentive">
        <span>Same as Home</span>
        <input className="fancy-check raisable" type="checkbox" checked={draft.sameAsHome}
          onChange={event => dispatch(draftActions.sameAsHomeChosen({sameAsHome: event.currentTarget.checked}))}/>
      </label>}
    </AddressFields>

    <FancyTextarea className="details-cell" value={user.details} readOnly={readOnly}
      onChange={event => dispatch(draftActions.detailsEdited({details: event.currentTarget.value}))}/>

    <FormButtons/>

  </form></draftContexts.State.Provider>;
};
