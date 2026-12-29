import {FC, PropsWithChildren, useReducer} from 'react';
import {useLocation} from 'react-router';
import {feedbackDraft} from './feedbackDraft';
import {FeedbackDraftContext} from './feedbackDraftContext';

export const FeedbackDraftProvider: FC<PropsWithChildren> = ({children}) => {
  const {pathname} = useLocation();
  const kept = useReducer(feedbackDraft.reduce, pathname, feedbackDraft.initial);
  return <FeedbackDraftContext.Provider value={kept}>{children}</FeedbackDraftContext.Provider>;
};
