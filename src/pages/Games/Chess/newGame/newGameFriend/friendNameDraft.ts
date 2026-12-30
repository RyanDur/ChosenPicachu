import {actions, reducers} from '@components/store';

type FriendNameDraft = {readonly visit: string; readonly unwritten?: string; readonly writing?: string};

type FriendNameDraftChange =
  | {readonly type: 'changedTo'; readonly name: string}
  | {readonly type: 'written'; readonly name: string}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly written: string};

const initial = (visit: string): FriendNameDraft => ({visit});

const keptThroughItsOwnWrite = (
  {unwritten, writing}: FriendNameDraft, written: string
): Pick<FriendNameDraft, 'unwritten'> => writing === written ? {unwritten} : {};

const reduce = reducers.from<FriendNameDraft, FriendNameDraftChange>({
  changedTo: (typed, {name}): FriendNameDraft => ({...typed, unwritten: name}),
  written: (typed, {name}): FriendNameDraft => ({...typed, writing: name}),
  addressChanged: (typed, {visit, written}): FriendNameDraft => ({visit, ...keptThroughItsOwnWrite(typed, written)})
});

const change = actions.creatorsOf<FriendNameDraftChange>();

export const friendNameDraft = {
  initial,
  reduce,
  changedTo: change('changedTo'),
  written: change('written'),
  addressChanged: change('addressChanged')
};
