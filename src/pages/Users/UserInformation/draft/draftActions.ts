import {actions} from '@components/store';
import {CalendarDay} from '@components/dates';
import {Address, NewUser, User} from '@components/roster';

export type AddressName = 'home' | 'work';

export type DraftAction =
  | {readonly type: 'firstNameEdited'; readonly firstName: string}
  | {readonly type: 'lastNameEdited'; readonly lastName: string}
  | {readonly type: 'emailEdited'; readonly email: string}
  | {readonly type: 'dateOfBirthEdited'; readonly dateOfBirth?: CalendarDay}
  | {readonly type: 'addressEdited'; readonly name: AddressName; readonly address: Address}
  | {readonly type: 'detailsEdited'; readonly details: string}
  | {readonly type: 'avatarDrawn'; readonly avatar: string}
  | {readonly type: 'sameAsHomeChosen'; readonly sameAsHome: boolean}
  | {readonly type: 'addSent'; readonly confirmedAdds: number}
  | {readonly type: 'draftRestarted'; readonly user: NewUser | User};

const action = actions.creatorsOf<DraftAction>();

export const draftActions = {
  firstNameEdited: action('firstNameEdited'),
  lastNameEdited: action('lastNameEdited'),
  emailEdited: action('emailEdited'),
  dateOfBirthEdited: action('dateOfBirthEdited'),
  addressEdited: action('addressEdited'),
  detailsEdited: action('detailsEdited'),
  avatarDrawn: action('avatarDrawn'),
  sameAsHomeChosen: action('sameAsHomeChosen'),
  addSent: action('addSent'),
  draftRestarted: action('draftRestarted')
};
