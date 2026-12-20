import {unions} from '@components/unions';

type FriendTyped = {readonly visit: string; readonly unwritten?: string};

type FriendTypedChange =
  | {readonly type: 'typed'; readonly name: string}
  | {readonly type: 'addressChanged'; readonly visit: string};

const initial = (visit: string): FriendTyped => ({visit});

const reduce = (typed: FriendTyped, change: FriendTypedChange): FriendTyped => unions.caseOf(change, 'type', {
  typed: ({name}): FriendTyped => ({...typed, unwritten: name}),
  addressChanged: ({visit}): FriendTyped => ({visit})
});

export const friendTyped = {
  initial,
  reduce,
  typed: (name: string): FriendTypedChange => ({type: 'typed', name}),
  addressChanged: (visit: string): FriendTypedChange => ({type: 'addressChanged', visit})
};
