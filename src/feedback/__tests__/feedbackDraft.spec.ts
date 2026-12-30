import {HTTPError} from '@transport';
import {feedbackChange, type FeedbackChange} from '../feedbackChange';
import {github} from '../github';
import {feedbackDraft, type Draft} from '../feedbackDraft';

const tables = '/demos/tables/';
const gallery = '/gallery';

const openOn = feedbackDraft.reduce(feedbackDraft.initial(tables), feedbackChange.opened({key: tables}));
const noteAt = 'https://github.test/github.discussions/9';
const inTurn = (draft: Draft, ...changes: FeedbackChange[]): Draft => changes.reduce(feedbackDraft.reduce, draft);

describe('the feedback reducer', () => {
  test('should start a new opening on the page it was opened on, linking to Discussions', () => {
    const draft = feedbackDraft.reduce({...feedbackDraft.initial(gallery), thread: 'https://github.test/github.discussions/1'}, feedbackChange.opened({key: tables}));

    expect(draft.key).toBe(tables);
    expect(draft.thread).toBe(github.discussions);
  });

  test('should keep the words a reader typed across a close and a reopening', () => {
    const draft = feedbackDraft.reduce(feedbackDraft.reduce(openOn, feedbackChange.wordsEdited({words: 'A step does not build.'})), feedbackChange.opened({key: tables}));

    expect(draft.words).toBe('A step does not build.');
  });

  test('should link to the thread found for the page the dialog is about', () => {
    const draft = feedbackDraft.reduce(openOn, feedbackChange.threadFound({key: tables, url: 'https://github.test/github.discussions/7'}));

    expect(draft.thread).toBe('https://github.test/github.discussions/7');
  });

  test('should ignore a thread found for a page the dialog has moved on from', () => {
    const galleryDraft = feedbackDraft.reduce(openOn, feedbackChange.opened({key: gallery}));

    const draft = feedbackDraft.reduce(galleryDraft, feedbackChange.threadFound({key: tables, url: 'https://github.test/github.discussions/7'}));

    expect(draft.thread).toBe(github.discussions);
  });

  test('should link to Discussions when the page has no thread it can find', () => {
    const draft = feedbackDraft.reduce({...openOn, thread: 'https://github.test/github.discussions/7'}, feedbackChange.threadNotFound({key: tables}));

    expect(draft.thread).toBe(github.discussions);
  });

  test('should link to Discussions when the look for its thread fails', () => {
    const draft = feedbackDraft.reduce({...openOn, thread: 'https://github.test/github.discussions/7'}, feedbackChange.threadLookupFailed({key: tables}));

    expect(draft.thread).toBe(github.discussions);
  });

  test('should hold the words and the way to reach the reader as they are typed', () => {
    const draft = feedbackDraft.reduce(feedbackDraft.reduce(openOn, feedbackChange.wordsEdited({words: 'It hides.'})), feedbackChange.reachEdited({reach: 'reader@example.test'}));

    expect(draft.words).toBe('It hides.');
    expect(draft.reach).toBe('reader@example.test');
  });

  test('should clear the sent note and link to it', () => {
    const typed = feedbackDraft.reduce(feedbackDraft.reduce(openOn, feedbackChange.wordsEdited({words: 'It hides.'})), feedbackChange.noteSubmitted());

    const draft = feedbackDraft.reduce(typed, feedbackChange.noteSent({url: 'https://github.test/github.discussions/9'}));

    expect(draft.words).toBe('');
    expect(draft.sending).toEqual({type: 'writing'});
    expect(draft.sentNote).toEqual({type: 'unread', url: 'https://github.test/github.discussions/9'});
  });

  test('should keep words typed while the note was sending, once GitHub answers', () => {
    const sending = inTurn(openOn, feedbackChange.wordsEdited({words: 'The sort menu hides.'}), feedbackChange.noteSubmitted());
    const typedOn = inTurn(sending, feedbackChange.wordsEdited({words: 'The sort menu hides. It also flickers.'}));

    const draft = inTurn(typedOn, feedbackChange.noteSent({url: noteAt}));

    expect(draft.words).toBe('The sort menu hides. It also flickers.');
  });

  test('should clear the sent words once GitHub answers, though the way to reach was changed while sending', () => {
    const sending = inTurn(openOn, feedbackChange.wordsEdited({words: 'The sort menu hides.'}), feedbackChange.noteSubmitted());
    const reachAdded = inTurn(sending, feedbackChange.reachEdited({reach: 'reader@example.test'}));

    const draft = inTurn(reachAdded, feedbackChange.noteSent({url: noteAt}));

    expect(draft.words).toBe('');
  });

  test('should keep the link to a sent note through the next opening', () => {
    const sending = inTurn(openOn, feedbackChange.wordsEdited({words: 'It hides.'}), feedbackChange.noteSubmitted());

    const draft = inTurn(sending, feedbackChange.noteSent({url: noteAt}), feedbackChange.opened({key: tables}));

    expect(draft.sentNote).toEqual({type: 'read', url: noteAt});
  });

  test('should drop the link to a sent note on the opening after that', () => {
    const sending = inTurn(openOn, feedbackChange.wordsEdited({words: 'It hides.'}), feedbackChange.noteSubmitted());
    const reopened = inTurn(sending, feedbackChange.noteSent({url: noteAt}), feedbackChange.opened({key: tables}));

    const draft = inTurn(reopened, feedbackChange.opened({key: tables}));

    expect(draft.sentNote).toEqual({type: 'none'});
  });

  test('should drop the link to a sent note once the next note is sent', () => {
    const sent = inTurn(openOn, feedbackChange.wordsEdited({words: 'It hides.'}), feedbackChange.noteSubmitted(), feedbackChange.noteSent({url: noteAt}));
    const typedAgain = inTurn(sent, feedbackChange.wordsEdited({words: 'It also flickers.'}));

    const draft = inTurn(typedAgain, feedbackChange.noteSubmitted());

    expect(draft.sentNote).toEqual({type: 'none'});
  });

  test('should say why GitHub refused the note on screen', () => {
    const sending = feedbackDraft.reduce(openOn, feedbackChange.noteSubmitted());

    const draft = feedbackDraft.reduce(sending, feedbackChange.noteRefused({why: HTTPError.FORBIDDEN}));

    expect(draft.sending).toEqual({type: 'refused', why: HTTPError.FORBIDDEN});
  });

  test('should say why GitHub refused a note even after the dialog was reopened', () => {
    const sending = feedbackDraft.reduce(openOn, feedbackChange.noteSubmitted());
    const reopened = feedbackDraft.reduce(sending, feedbackChange.opened({key: tables}));

    const draft = feedbackDraft.reduce(reopened, feedbackChange.noteRefused({why: HTTPError.FORBIDDEN}));

    expect(draft.sending).toEqual({type: 'refused', why: HTTPError.FORBIDDEN});
  });

  test('should drop a refusal on the second opening after it arrived', () => {
    const refused = inTurn(
      openOn,
      feedbackChange.noteSubmitted(),
      feedbackChange.noteRefused({why: HTTPError.FORBIDDEN})
    );

    const draft = inTurn(refused, feedbackChange.opened({key: tables}), feedbackChange.opened({key: tables}));

    expect(draft.sending).toEqual({type: 'writing'});
  });
});
