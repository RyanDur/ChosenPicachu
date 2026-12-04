import {nanoid} from 'nanoid';
import {startOfDay} from 'date-fns';
import {AvatarGenerator} from 'random-avatar-generator';
import {Address, NewUser, Person, User} from '@pages/Users/profile';
import {fibs} from '@components/fibs';
import {fakePeople} from './fake-people';

const draws = fibs.shared;

export type Roster = readonly User[];

export const found = (roster: Roster, id: string): User | undefined => roster.find(user => user.id === id);

export const added = (roster: Roster, user: NewUser): Roster => [{...user, id: nanoid()}, ...roster];

export const befriended = (roster: Roster, user: User): Roster => {
  const friendIds = new Set(user.friends);
  return roster.map(known => {
    if (known.id === user.id) return {...user, friends: [...friendIds]};
    if (friendIds.has(known.id)) return {
      ...known,
      friends: known.friends.includes(user.id) ? known.friends : [...known.friends, user.id]
    };
    return {...known, friends: known.friends.filter(id => id !== user.id)};
  });
};

export const without = (roster: Roster, id: string): Roster =>
  roster
    .map(known => ({...known, friends: known.friends.filter(friend => friend !== id)}))
    .filter(known => known.id !== id);

const randomNumberFromRange = (min: number, max = 6) => draws.randNumber({min, max: min + max - 1});
const generator = new AvatarGenerator();

const createDetails = (num = 10) =>
  Array.from({length: randomNumberFromRange(2, num)}, () => draws.randSentence()).join(' ');

const named = (firstName: string, lastName: string): Person => ({
  firstName,
  lastName,
  email: fakePeople.emailOf(firstName, lastName),
  dateOfBirth: startOfDay(draws.randBetweenDate({
    from: new Date(1946, 0, 1),
    to: new Date(2006, 0, 1)
  }))
});

export const createPerson = (): Person => named(fakePeople.firstName(), fakePeople.lastName());

export const createAddress = (): Address => ({
  city: fakePeople.city(),
  state: fakePeople.stateAbbr(),
  streetAddress: fakePeople.streetName(),
  streetAddressTwo: `Apt. ${draws.randNumber({min: 1, max: 999})}`,
  zip: fakePeople.zipCode()
});

export const createUser = (
  worksFromHome = false,
  address: () => Address = createAddress,
  person: () => Person = createPerson
): User => {
  const homeAddress = address();
  return ({
    id: nanoid(),
    person: person(),
    friends: [],
    homeAddress,
    work: worksFromHome ? 'home' : address(),
    details: createDetails(),
    avatar: generator.generateRandomAvatar()
  });
};

export const createRandomUsers = (num = randomNumberFromRange(3, 15)): User[] =>
  [...Array(num)].map(() => createUser(draws.rand([true, false])));
