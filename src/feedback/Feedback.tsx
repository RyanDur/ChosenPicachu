import {FC, KeyboardEvent, ReactNode, MouseEvent, SubmitEvent, useContext} from 'react';
import {useHref, useLocation, useMatch} from 'react-router';
import * as schema from 'schemawax';
import {empty, is, maybe, not} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {usePageName} from '@page-name';
import {useHydrated} from '@components';
import {Paths} from '@navigation';
import {useDecodedSearchParams} from '@navigation/search-params';
import {trouble} from '@transport';
import {unions} from '@components/unions';
import {github} from './github';
import {feedbackChange} from './feedbackChange';
import type {Sending} from './feedbackDraft';
import {drafting} from './drafting';
import {classes} from '@components';
import {Modal} from '@components/Modal';
import './Feedback.css';

const feedbackDialogId = 'feedback';

const sendsOnEnterInTheNote = (event: KeyboardEvent<HTMLFormElement>) => {
  if (not(event.target instanceof HTMLTextAreaElement)) return;
  if (event.key === 'Enter' && not(event.shiftKey) && not(event.nativeEvent.isComposing)) {
    event.preventDefault();
    event.currentTarget.requestSubmit();
  }
};

// React leaves `autofocus` out of the page and calls focus() as the field is drawn, while the dialog is still closed
const focusedOnOpening = (field: HTMLTextAreaElement | null): void => {
  maybe(field).map(drawn => drawn.setAttribute('autofocus', ''));
};

const refusal = ({type}: Sending): boolean => type === 'refused' || type === 'refusedBefore';

const refusalSaid = ({why}: Extract<Sending, {type: 'refused' | 'refusedBefore'}>): ReactNode =>
  `${trouble.with('GitHub')(why)}. Your words are still here.`;

const SentNoteLink: FC = () => {
  const [{sentNote}] = useContext(drafting);
  return sentNote.type !== 'none' && <>Sent. <a className="signpost" href={sentNote.url}>Read it on GitHub</a></>;
};

const NoteStatus: FC = () => {
  const [{sending}] = useContext(drafting);
  return unions.someCaseOf(sending, {
    sending: (): ReactNode => 'Sending the note to GitHub.',
    refused: refusalSaid,
    refusedBefore: refusalSaid
  }).orElse(<SentNoteLink/>);
};

const museumParam = {'gallery-tab': schema.string};

const withItsSlash = (pathname: string): string => pathname.endsWith('/') ? pathname : `${pathname}/`;

export const Feedback: FC = () => {
  const hydrated = useHydrated();
  const {feedbackToken, feedbackEndpoint} = useEnvironment();
  const location = useLocation();
  const {pathname} = location;
  const sentFrom = `${Paths.site}${useHref(location)}`;
  const {'gallery-tab': museum} = useDecodedSearchParams(museumParam);
  const onTheGallery = is(useMatch({path: Paths.artGallery, end: false}));
  const threadPath = is(useMatch({path: Paths.artGallery, end: true})) ? withItsSlash(pathname) : pathname;
  const pageName = usePageName();
  const [draft, dispatch] = useContext(drafting);
  if (empty(feedbackToken)) {
    return null;
  }

  // the discussions on GitHub are titled with each museum's address from before its name became gallery-tab
  const pageThread = maybe(onTheGallery ? museum : undefined).map(museumShown => `${threadPath}?tab=${museumShown}`).orElse(pathname);

  const opening = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();
    const here = {key: pageThread, name: pageName};
    dispatch(feedbackChange.opened({key: pageThread}));
    github.threadFor({endpoint: feedbackEndpoint, token: feedbackToken}, here)
      .onSuccess(found => dispatch(found.either(
        ({url}) => feedbackChange.threadFound({key: here.key, url}),
        () => feedbackChange.threadNotFound({key: here.key}))))
      .onFailure(() => dispatch(feedbackChange.threadLookupFailed({key: here.key})));
  };

  const send = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draft.sending.type === 'sending') {
      return;
    }
    const {words, reach} = draft;
    dispatch(feedbackChange.noteSubmitted());
    github.sent(
      {endpoint: feedbackEndpoint, token: feedbackToken},
      {page: {key: draft.key, name: pageName}, words, from: sentFrom, ...(empty(reach) ? {} : {reach})}
    )
      .onSuccess(url => dispatch(feedbackChange.noteSent({url})))
      .onFailure(why => dispatch(feedbackChange.noteRefused({why})));
  };

  return <>
    <p className={classes.of('feedback-item', 'field', not(hydrated) && 'gap-filled')}>
      <button type="button" command="show-modal" commandfor={hydrated ? feedbackDialogId : undefined}
        className="feedback-open path rail-aside bold attentive field borderless reachable"
        inert={not(hydrated)} onClick={opening}>Feedback</button>
      <output className="feedback-sent caption"><SentNoteLink/></output>
    </p>
    {hydrated && <Modal key={pageThread} id={feedbackDialogId} aria-labelledby="feedback-title" className="feedback-dialog backdrop veiled ink">
      <form className="feedback-form" onSubmit={send} onKeyDown={sendsOnEnterInTheNote}>
        <hgroup className="feedback-heading field">
          <h2 id="feedback-title" className="sub-title bold">Feedback</h2>
          <p className="paragraph">About: {pageName}</p>
        </hgroup>
        <p className="feedback-thread field paragraph">It goes to <a className="signpost" href={draft.thread}>this
          page’s thread on GitHub</a>, where you can read what others said.</p>
        <label className="feedback-field">
          <span className="feedback-label field bold approached">What did you find?</span>
          <textarea ref={focusedOnOpening} className="feedback-words bare card borderless paragraph ink" name="words" required enterKeyHint="send" value={draft.words}
            onChange={event => dispatch(feedbackChange.wordsEdited({words: event.currentTarget.value}))}/>
        </label>
        <label className="feedback-field">
          <span className="feedback-label field bold approached">A way to reach you, if you like</span>
          <input className="feedback-reach bare card borderless paragraph ink" type="text" name="reach" autoComplete="email" enterKeyHint="send" value={draft.reach}
            onChange={event => dispatch(feedbackChange.reachEdited({reach: event.currentTarget.value}))}/>
        </label>
        <fieldset className="feedback-actions field">
          <legend className="feedback-actions-name off-screen">Send or cancel</legend>
          <output className={classes.of('feedback-status', 'paragraph', refusal(draft.sending) && 'alarm-ink')}><NoteStatus/></output>
          <button type="button" className="feedback-cancel path sub-title bold attentive field hairline-outline ink reachable" commandfor={feedbackDialogId} command="close">{draft.sentNote.type === 'none' ? 'Cancel' : 'Close'}</button>
          <button type="submit" className="feedback-send path sub-title bold attentive inverse-filled borderless reachable" disabled={draft.sending.type === 'sending'}>Send</button>
        </fieldset>
      </form>
    </Modal>}
  </>;
};
