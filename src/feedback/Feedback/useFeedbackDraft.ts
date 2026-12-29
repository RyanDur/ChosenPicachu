import {ActionDispatch, useContext} from 'react';
import {FeedbackChange} from '../feedbackChange';
import {Draft} from '../feedbackDraft';
import {FeedbackDraftContext} from '../feedbackDraftContext';

export const useFeedbackDraft = (): [Draft, ActionDispatch<[FeedbackChange]>] => useContext(FeedbackDraftContext);
