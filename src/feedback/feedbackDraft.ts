import {HTTPError} from '@transport';
import {unions} from '@components/unions';
import {FeedbackChange} from './feedbackChange';
import {github} from './github';

export type Sending =
  | {state: 'writing'}
  | {state: 'sending'; words: string; reach: string}
  | {state: 'refused'; why: HTTPError}
  | {state: 'refusedBefore'; why: HTTPError};

export type SentNote = {state: 'none'} | {state: 'unread'; url: string} | {state: 'read'; url: string};

export type Draft = {
  key: string;
  thread: string;
  words: string;
  reach: string;
  sending: Sending;
  sentNote: SentNote;
};

const draftAt = (key: string): Draft =>
  ({key, thread: github.discussions, words: '', reach: '', sending: {state: 'writing'}, sentNote: {state: 'none'}});

const aboutPage = (draft: Draft, key: string): boolean => draft.key === key;
const unsent = (now: string, sent: string): string => now === sent ? '' : now;
const unsentWords = ({sending, words, reach}: Draft): Pick<Draft, 'words' | 'reach'> =>
  sending.state === 'sending' ? {words: unsent(words, sending.words), reach: unsent(reach, sending.reach)} : {words, reach};
const sendingOnOpening = ({sending}: Draft): Sending => unions.someCaseOf(sending, 'state', {
  sending: (stillSending): Sending => stillSending,
  refused: ({why}): Sending => ({state: 'refusedBefore', why})
}).orElse({state: 'writing'});
const readOnOpening = ({sentNote}: Draft): SentNote => sentNote.state === 'unread' ? {state: 'read', url: sentNote.url} : {state: 'none'};

const reduce = (draft: Draft, action: FeedbackChange): Draft => unions.caseOf(action, 'type', {
  opened: ({key}): Draft => ({
    ...draft,
    key,
    thread: github.discussions,
    sending: sendingOnOpening(draft),
    sentNote: readOnOpening(draft)
  }),
  threadFound: ({key, url}): Draft => aboutPage(draft, key) ? {...draft, thread: url} : draft,
  threadUnknown: ({key}): Draft => aboutPage(draft, key) ? {...draft, thread: github.discussions} : draft,
  wordsEdited: ({words}): Draft => ({...draft, words}),
  reachEdited: ({reach}): Draft => ({...draft, reach}),
  noteSubmitted: (): Draft =>
    ({...draft, sentNote: {state: 'none'}, sending: {state: 'sending', words: draft.words, reach: draft.reach}}),
  noteSent: ({url}): Draft =>
    ({...draft, ...unsentWords(draft), sentNote: {state: 'unread', url}, sending: {state: 'writing'}}),
  noteRefused: ({why}): Draft => ({...draft, sending: {state: 'refused', why}})
});

export const feedbackDraft = {initial: draftAt, reduce};
