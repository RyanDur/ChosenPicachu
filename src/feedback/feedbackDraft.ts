import {HTTPError} from '@transport';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {FeedbackChange} from './feedbackChange';
import {github} from './github';

export type Sending =
  | {type: 'writing'}
  | {type: 'sending'; words: string; reach: string}
  | {type: 'refused'; why: HTTPError}
  | {type: 'refusedBefore'; why: HTTPError};

export type SentNote = {type: 'none'} | {type: 'unread'; url: string} | {type: 'read'; url: string};

export type Draft = {
  key: string;
  thread: string;
  words: string;
  reach: string;
  sending: Sending;
  sentNote: SentNote;
};

const draftAt = (key: string): Draft =>
  ({key, thread: github.discussions, words: '', reach: '', sending: {type: 'writing'}, sentNote: {type: 'none'}});

const aboutPage = (draft: Draft, key: string): boolean => draft.key === key;
const unsent = (now: string, sent: string): string => now === sent ? '' : now;
const unsentWords = ({sending, words, reach}: Draft): Pick<Draft, 'words' | 'reach'> =>
  sending.type === 'sending' ? {words: unsent(words, sending.words), reach: unsent(reach, sending.reach)} : {words, reach};
const sendingOnOpening = ({sending}: Draft): Sending => unions.someCaseOf(sending, {
  sending: (stillSending): Sending => stillSending,
  refused: ({why}): Sending => ({type: 'refusedBefore', why})
}).orElse({type: 'writing'});
const readOnOpening = ({sentNote}: Draft): SentNote => unions.caseOf(sentNote, {
  none: (none): SentNote => none,
  unread: ({url}): SentNote => ({type: 'read', url}),
  read: (): SentNote => ({type: 'none'})
});

const withNoThread = (draft: Draft, key: string): Draft =>
  aboutPage(draft, key) ? {...draft, thread: github.discussions} : draft;

const reduce = reducers.from<Draft, FeedbackChange>({
  opened: (draft, {key}): Draft => ({
    ...draft,
    key,
    thread: github.discussions,
    sending: sendingOnOpening(draft),
    sentNote: readOnOpening(draft)
  }),
  threadFound: (draft, {key, url}): Draft => aboutPage(draft, key) ? {...draft, thread: url} : draft,
  threadNotFound: (draft, {key}): Draft => withNoThread(draft, key),
  threadLookupFailed: (draft, {key}): Draft => withNoThread(draft, key),
  wordsEdited: (draft, {words}): Draft => ({...draft, words}),
  reachEdited: (draft, {reach}): Draft => ({...draft, reach}),
  noteSubmitted: (draft): Draft =>
    ({...draft, sentNote: {type: 'none'}, sending: {type: 'sending', words: draft.words, reach: draft.reach}}),
  noteSent: (draft, {url}): Draft =>
    ({...draft, ...unsentWords(draft), sentNote: {type: 'unread', url}, sending: {type: 'writing'}}),
  noteRefused: (draft, {why}): Draft => ({...draft, sending: {type: 'refused', why}})
});

export const feedbackDraft = {initial: draftAt, reduce};
