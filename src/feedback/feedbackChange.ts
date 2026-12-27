import {actions} from '@components/store';
import {HTTPError} from '@transport';

export type Opened = {readonly type: 'opened'; readonly key: string};
export type ThreadFound = {readonly type: 'threadFound'; readonly key: string; readonly url: string};
export type ThreadNotFound = {readonly type: 'threadNotFound'; readonly key: string};
export type ThreadLookupFailed = {readonly type: 'threadLookupFailed'; readonly key: string};
export type WordsEdited = {readonly type: 'wordsEdited'; readonly words: string};
export type ReachEdited = {readonly type: 'reachEdited'; readonly reach: string};
export type NoteSubmitted = {readonly type: 'noteSubmitted'};
export type NoteSent = {readonly type: 'noteSent'; readonly url: string};
export type NoteRefused = {readonly type: 'noteRefused'; readonly why: HTTPError};

export type FeedbackChange =
  | Opened
  | ThreadFound
  | ThreadNotFound
  | ThreadLookupFailed
  | WordsEdited
  | ReachEdited
  | NoteSubmitted
  | NoteSent
  | NoteRefused;

const change = actions.creatorsOf<FeedbackChange>();

export const feedbackChange = {
  opened: change('opened'),
  threadFound: change('threadFound'),
  threadNotFound: change('threadNotFound'),
  threadLookupFailed: change('threadLookupFailed'),
  wordsEdited: change('wordsEdited'),
  reachEdited: change('reachEdited'),
  noteSubmitted: change('noteSubmitted'),
  noteSent: change('noteSent'),
  noteRefused: change('noteRefused')
};
