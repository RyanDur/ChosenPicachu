import {reducers} from '@components/store';
import type {FriendsChange} from './friendsChange';

export type SearchField = {
  readonly visit: string;
  readonly unwritten?: string;
  readonly writing?: string;
  readonly timesFollowed: number;
};

const atFirst: SearchField = {visit: '', timesFollowed: 0};

const keptThroughItsOwnWrite = ({unwritten, writing}: SearchField, written: string): Pick<SearchField, 'unwritten'> =>
  writing === written ? {unwritten} : {};

const clearedByFollow = (field: SearchField): SearchField =>
  ({...field, unwritten: '', timesFollowed: field.timesFollowed + 1});

const reduce = reducers.fromSome<SearchField, FriendsChange>({
  typed: (field, {text}): SearchField => ({...field, unwritten: text}),
  addressChanged: (field, {visit, written}): SearchField =>
    ({visit, timesFollowed: field.timesFollowed, ...keptThroughItsOwnWrite(field, written)}),
  searchWritten: (field, {search}): SearchField => ({...field, writing: search}),
  tabClosed: (field): SearchField => ({...field, timesFollowed: 0})
});

export const searchField = {atFirst, reduce, clearedByFollow};
