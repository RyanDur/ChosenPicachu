import {reducers} from '@components/store';

type FriendTyped = {readonly visit: string; readonly unwritten?: string; readonly writing?: string};

type FriendTypedChange =
  | {readonly type: 'changedTo'; readonly name: string}
  | {readonly type: 'written'; readonly name: string}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly written: string};

const initial = (visit: string): FriendTyped => ({visit});

const keptThroughItsOwnWrite = ({unwritten, writing}: FriendTyped, written: string): Pick<FriendTyped, 'unwritten'> =>
  writing === written ? {unwritten} : {};

const reduce = reducers.from<FriendTyped, FriendTypedChange>({
  changedTo: (typed, {name}): FriendTyped => ({...typed, unwritten: name}),
  written: (typed, {name}): FriendTyped => ({...typed, writing: name}),
  addressChanged: (typed, {visit, written}): FriendTyped => ({visit, ...keptThroughItsOwnWrite(typed, written)})
});

export const friendTyped = {
  initial,
  reduce,
  changedTo: (name: string): FriendTypedChange => ({type: 'changedTo', name}),
  written: (name: string): FriendTypedChange => ({type: 'written', name}),
  addressChanged: (visit: string, written: string): FriendTypedChange => ({type: 'addressChanged', visit, written})
};
