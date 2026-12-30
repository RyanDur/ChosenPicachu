import {useContext} from 'react';
import {FrameFactsContext, HeldFrameFacts} from './frameFactsContext';

export const useFrameFacts = (): HeldFrameFacts => useContext(FrameFactsContext);
