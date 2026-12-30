import {reducers} from '@components/store';
import type {FriendsChange} from './friendsChange';

export type FriendsQuestion = 'presence' | 'ratings' | 'lastPlayed';

type UnansweredQuestions = readonly FriendsQuestion[];

const atFirst: UnansweredQuestions = [];

const newest = (unanswered: UnansweredQuestions, question: FriendsQuestion): UnansweredQuestions =>
  [...unanswered.filter(asked => asked !== question), question];

const reduce = reducers.fromSome<UnansweredQuestions, FriendsChange>({
  notSeen: (unanswered): UnansweredQuestions => newest(unanswered, 'presence'),
  notRated: (unanswered): UnansweredQuestions => newest(unanswered, 'ratings'),
  stoppedAsking: (unanswered): UnansweredQuestions => newest(unanswered, 'lastPlayed')
});

export const unansweredQuestions = {atFirst, reduce};
