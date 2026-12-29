import {Dispatch, createContext} from 'react';
import {DraftAction} from './draftActions';
import {Draft, drafts} from './drafts';

export type HeldDraft = {
  readonly draft: Draft;
  readonly dispatch: Dispatch<DraftAction>;
};

export const DraftContext = createContext<HeldDraft>({
  draft: drafts.of(drafts.newUser('')), dispatch: () => undefined
});
