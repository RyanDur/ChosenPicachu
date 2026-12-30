import {reducers} from '@components/store';
import type {FriendsChange} from './friendsChange';

export type FriendsQuestion = 'presence' | 'ratings' | 'lastPlayed';

type UnansweredQuestions = readonly FriendsQuestion[];

const atFirst: UnansweredQuestions = [];

const reduce = reducers.fromSome<UnansweredQuestions, FriendsChange>({
  notSeen: (unanswered): UnansweredQuestions => [...unanswered, 'presence'],
  notRated: (unanswered): UnansweredQuestions => [...unanswered, 'ratings'],
  stoppedAsking: (unanswered): UnansweredQuestions => [...unanswered, 'lastPlayed']
});

export const unansweredQuestions = {atFirst, reduce};
