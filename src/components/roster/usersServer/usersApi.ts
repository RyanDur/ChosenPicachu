import * as schema from 'schemawax';
import {Maybe, nothing, Result, some, tryCatch} from '@ryandur/sand';
import {CalendarDay, calendarDay} from '@components/dates';
import {http} from '@transport';
import {decoded} from '@transport';
import {HTTPError} from '@transport';
import {NewUser, User} from '../profile';

export type UsersAPI = {
  getAll: () => Result.Async<User[], HTTPError>;
  add: (user: NewUser) => Result.Async<User[], HTTPError>;
  update: (user: User) => Result.Async<User[], HTTPError>;
  delete: (user: User) => Result.Async<User[], HTTPError>;
};

type UsersApiNeeds = {
  readonly usersDomain: string;
  readonly dayOf: (moment: number) => CalendarDay;
};

const AddressDecoder = schema.object({
  required: {streetAddress: schema.string, city: schema.string, state: schema.string, zip: schema.string},
  optional: {streetAddressTwo: schema.string}
});

// while the site updates, the last version's service worker can answer, and it sends the moment the day began
const dayAtMoment = (text: string, dayOf: UsersApiNeeds['dayOf']): Maybe<CalendarDay> =>
  tryCatch(() => dayOf(Date.parse(text)), () => text).either(day => some(day), () => nothing());

const birthdayIn = (text: string, dayOf: UsersApiNeeds['dayOf']): Maybe<CalendarDay> =>
  calendarDay.read(text).either(day => some(day), () => dayAtMoment(text, dayOf));

const personDecoder = (dayOf: UsersApiNeeds['dayOf']) => schema.object({
  required: {firstName: schema.string, lastName: schema.string, email: schema.string},
  optional: {dateOfBirth: schema.string.andThen(text => birthdayIn(text, dayOf))}
}).andThen(({dateOfBirth = nothing(), ...person}) =>
  dateOfBirth.either(day => ({...person, dateOfBirth: day}), () => person));

const userDecoder = (dayOf: UsersApiNeeds['dayOf']) => schema.object({
  required: {
    id: schema.string,
    person: personDecoder(dayOf),
    friends: schema.array(schema.string),
    homeAddress: AddressDecoder,
    avatar: schema.string
  },
  optional: {work: schema.oneOf(schema.literal('home'), AddressDecoder), details: schema.string}
});

export const usersApi = ({usersDomain, dayOf}: UsersApiNeeds): UsersAPI => {
  const usersDecoder = schema.array(userDecoder(dayOf));
  const getAll = (): Result.Async<User[], HTTPError> =>
    http.get(usersDomain).mBind(decoded.by(usersDecoder));

  return {
    getAll,
    add: user => http.post(usersDomain, user).mBind(decoded.by(usersDecoder)),
    update: user => http.put(`${usersDomain}/${user.id}`, user).mBind(getAll),
    delete: user => http.delete(`${usersDomain}/${user.id}`).mBind(getAll)
  };
};
