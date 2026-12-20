import {unions} from '@components/unions';

type FriendTyped = {readonly visit: string; readonly unwritten?: string};

type FriendTypedChange =
  | {readonly type: 'changedTo'; readonly name: string}
  | {readonly type: 'addressChanged'; readonly visit: string};

const initial = (visit: string): FriendTyped => ({visit});

const reduce = (typed: FriendTyped, change: FriendTypedChange): FriendTyped => unions.caseOf(change, 'type', {
  changedTo: ({name}): FriendTyped => ({...typed, unwritten: name}),
  addressChanged: ({visit}): FriendTyped => ({visit})
});

export const friendTyped = {
  initial,
  reduce,
  changedTo: (name: string): FriendTypedChange => ({type: 'changedTo', name}),
  addressChanged: (visit: string): FriendTypedChange => ({type: 'addressChanged', visit})
};
