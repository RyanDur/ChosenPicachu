import {Address, NewUser, User} from '@components/roster';
import {Maybe, maybe, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {Opening} from '../../openings';
import {AddressName, DraftAction} from './draftActions';

type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;

export type Draft = {
  user: DistributiveOmit<NewUser | User, 'work'>;
  sameAsHome: boolean;
  typedWork?: Address;
  avatarsDrawn: number;
  confirmedAddsAtSending?: number;
};

type Drafts = {
  of: (user: NewUser | User) => Draft;
  userIn: (draft: Draft) => NewUser | User;
  newUser: (avatar: string) => NewUser;
  keyOf: (open: Opening) => string;
  startingFrom: (open: Opening, drawsAvatar: () => string) => NewUser | User;
  followsHome: (draft: Draft, name: AddressName) => boolean;
  addressFor: (draft: Draft, name: AddressName) => Address;
  avatarReport: (draft: Draft) => string;
  sentAddConfirmed: (draft: Draft, confirmedAdds: number) => boolean;
  reduce: (draft: Draft, action: DraftAction) => Draft;
};

const unwritten: Address = {streetAddress: '', city: '', state: '', zip: ''};

const of = ({work, ...user}: NewUser | User): Draft => ({
  user,
  sameAsHome: work === 'home',
  ...(work === 'home' ? {} : maybe(work).map(typedWork => ({typedWork})).orElse({})),
  avatarsDrawn: 0
});

const newUser = (avatar: string): NewUser =>
  ({person: {firstName: '', lastName: '', email: ''}, friends: [], homeAddress: unwritten, avatar});

const shown = (open: Opening): Maybe<User> => unions.caseOf(open, {
  adding: ({copying}): Maybe<User> => maybe(copying),
  viewing: ({user}): Maybe<User> => some(user),
  editing: ({user}): Maybe<User> => some(user)
});

const edited = (draft: Draft, user: Draft['user']): Draft => ({...draft, user});

type DraftAddress = {
  readonly followsHome: (draft: Draft) => boolean;
  readonly shown: (draft: Draft) => Maybe<Address>;
  readonly edited: (draft: Draft, address: Address) => Draft;
};

const addresses: Readonly<Record<AddressName, DraftAddress>> = {
  home: {
    followsHome: () => false,
    shown: ({user}): Maybe<Address> => some(user.homeAddress),
    edited: (draft, homeAddress): Draft => edited(draft, {...draft.user, homeAddress})
  },
  work: {
    followsHome: ({sameAsHome}) => sameAsHome,
    shown: ({user, sameAsHome, typedWork}): Maybe<Address> => maybe(sameAsHome ? user.homeAddress : typedWork),
    edited: (draft, typedWork): Draft => ({...draft, typedWork})
  }
};

type Person = Draft['user']['person'];

const personEdited = <Field extends keyof Person>(draft: Draft, edit: Pick<Person, Field>): Draft =>
  edited(draft, {...draft.user, person: {...draft.user.person, ...edit}});

const reduce = reducers.from<Draft, DraftAction>({
  firstNameEdited: (draft, {firstName}): Draft => personEdited(draft, {firstName}),
  lastNameEdited: (draft, {lastName}): Draft => personEdited(draft, {lastName}),
  emailEdited: (draft, {email}): Draft => personEdited(draft, {email}),
  dateOfBirthEdited: (draft, {dateOfBirth}): Draft => personEdited(draft, {dateOfBirth}),
  addressEdited: (draft, {name, address}): Draft => addresses[name].edited(draft, address),
  detailsEdited: (draft, {details}): Draft => edited(draft, {...draft.user, details}),
  avatarDrawn: (draft, {avatar}): Draft =>
    ({...draft, user: {...draft.user, avatar}, avatarsDrawn: draft.avatarsDrawn + 1}),
  sameAsHomeChosen: (draft, {sameAsHome}): Draft => ({...draft, sameAsHome}),
  addSent: (draft, {confirmedAdds}): Draft => ({...draft, confirmedAddsAtSending: confirmedAdds}),
  restarted: (_, {user: reset}): Draft => of(reset)
});

export const drafts: Drafts = {
  of,
  userIn: ({user, sameAsHome, typedWork}) => ({...user, work: sameAsHome ? 'home' : typedWork}),
  newUser,
  keyOf: open => `${open.type}:${shown(open).map(({id}) => id).orElse('')}`,
  startingFrom: (open, drawsAvatar) => shown(open).either((user): NewUser | User => user, () => newUser(drawsAvatar())),
  followsHome: (draft, name) => addresses[name].followsHome(draft),
  addressFor: (draft, name) => addresses[name].shown(draft).orElse(unwritten),
  avatarReport: ({avatarsDrawn}) =>
    avatarsDrawn === 0 ? '' : `${avatarsDrawn} new avatar${avatarsDrawn === 1 ? '' : 's'} drawn.`,
  sentAddConfirmed: ({confirmedAddsAtSending}, confirmedAdds) =>
    maybe(confirmedAddsAtSending).map(addsAtSending => addsAtSending !== confirmedAdds).orElse(false),
  reduce
};
