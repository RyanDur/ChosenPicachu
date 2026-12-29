import {useContext} from 'react';
import {ChatDraft, ChatDraftContext} from './chatDraftContext';

export const useChatDraft = (): ChatDraft => useContext(ChatDraftContext);
