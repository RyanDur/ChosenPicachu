import {Dispatch, useEffect, useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {Collections, SearchOptions} from '@components/museums';
import {Museum} from '@components/museums/museum';
import {useGalleryCollections} from '@pages/Gallery/useGalleryCollections';
import {PageTime, usePageTime} from '@page/pageTime';
import {limits} from '@pages/Gallery/limits';
import {actions, reducers} from '@components/store';

const suggestionPauseMilliseconds = 300;

type Draft = {typed: string; suggestions: SearchOptions};

type Typed = {readonly type: 'typed'; readonly words: string};
type Suggested = {readonly type: 'suggested'; readonly suggestions: SearchOptions};
type Cleared = {readonly type: 'cleared'};
type DraftChange = Typed | Suggested | Cleared;

const change = actions.creatorsOf<DraftChange>();

const draftChange = {
  typed: change('typed'),
  suggested: (suggestions: SearchOptions) => change('suggested')({suggestions: [...new Set(suggestions)]}),
  cleared: change('cleared')
};

const suggestionsFor = (
  collections: Collections,
  typed: string,
  museum: Museum,
  dispatch: Dispatch<DraftChange>
) =>
  collections.suggestions({search: typed.toLowerCase(), count: limits.search, museum})
    .onSuccess(found => dispatch(draftChange.suggested(found)))
    .onFailure(() => dispatch(draftChange.suggested([])));

const blank: Draft = {typed: '', suggestions: []};

const nextDraft = reducers.from<Draft, DraftChange>({
  typed: (draft, {words}): Draft => ({...draft, typed: words}),
  suggested: (draft, {suggestions}): Draft => ({...draft, suggestions}),
  cleared: (): Draft => blank
});

type CancelableCall = {cancel: () => void};

const afterPause = (after: PageTime['after'], ask: () => CancelableCall): () => void => {
  const movedOn = new AbortController();
  const stopWaiting = after(suggestionPauseMilliseconds, () => {
    const call = ask();
    movedOn.signal.addEventListener('abort', () => call.cancel());
  });
  return () => {
    stopWaiting();
    movedOn.abort();
  };
};

export const useSuggestions = (tab?: Museum) => {
  const collections = useGalleryCollections();
  const {after} = usePageTime();
  const [{typed, suggestions}, dispatch] = useReducer(nextDraft, blank);

  useEffect(() => {
    if (typed === '') return () => undefined;
    return maybe(tab)
      .map(museum => afterPause(after, () => suggestionsFor(collections, typed, museum, dispatch)))
      .orElse(() => undefined);
  }, [collections, after, typed, tab]);

  return {
    suggestions,
    typed: (words: string): void => dispatch(draftChange.typed({words})),
    cleared: (): void => dispatch(draftChange.cleared())
  };
};
