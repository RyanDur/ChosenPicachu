import {Maybe, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import type {Finding, FriendsChange} from './friendsChange';

const atFirst: Maybe<Finding> = nothing();

const foundFor = (finding: Maybe<Finding>, search: string): Maybe<Finding> =>
  finding.mBind(answer => answer.term === search ? some(answer) : nothing());

const namesFound = (finding: Maybe<Finding>, search: string): readonly string[] => foundFor(finding, search)
  .mBind(answer => unions.someCaseOf(answer, {found: ({names}): readonly string[] => names})).orElse([]);

const reduce = reducers.fromSome<Maybe<Finding>, FriendsChange>({
  searchStarted: (): Maybe<Finding> => atFirst,
  searched: (_, {finding}): Maybe<Finding> => some(finding),
  tabClosed: (): Maybe<Finding> => atFirst
});

export const playerSearch = {atFirst, reduce, foundFor, namesFound};
