import {ActionDispatch, createContext} from 'react';
import {FeedbackChange} from './feedbackChange';
import {Draft, feedbackDraft} from './feedbackDraft';

export const FeedbackDraftContext = createContext<[Draft, ActionDispatch<[FeedbackChange]>]>(
  [feedbackDraft.initial('/'), () => undefined]
);
