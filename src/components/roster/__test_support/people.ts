import {faker} from '@faker-js/faker';
import {CalendarDay, calendarDay} from '@components/dates';
import {Address, User} from '../profile';

type Traits = {
  readonly id?: string;
  readonly firstName?: string;
  readonly dateOfBirth?: CalendarDay;
  readonly work?: 'home' | Address;
  readonly friends?: readonly string[];
};

export const anAddress = (): Address => ({
  streetAddress: faker.location.streetAddress(),
  streetAddressTwo: faker.location.secondaryAddress(),
  city: faker.location.city(),
  state: faker.location.state({abbreviated: true}),
  zip: faker.location.zipCode('#####')
});

export const aUser = ({
  id = faker.string.nanoid(),
  firstName = faker.person.firstName(),
  dateOfBirth = calendarDay.of(faker.date.birthdate().getTime(), 'UTC'),
  work = anAddress(),
  friends = []
}: Traits = {}): User => ({
  id,
  person: {firstName, lastName: faker.person.lastName(), email: faker.internet.email({firstName}), dateOfBirth},
  friends: [...friends],
  homeAddress: anAddress(),
  work,
  details: faker.lorem.words(3),
  avatar: faker.image.avatar()
});

export const someUsers = [aUser(), aUser({work: 'home'}), aUser()];
