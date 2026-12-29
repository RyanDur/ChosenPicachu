import {useContext} from 'react';
import {DraftContext, HeldDraft} from './draftContext';

export const useDraft = (): HeldDraft => useContext(DraftContext);
