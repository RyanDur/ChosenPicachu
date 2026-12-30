import {createContext} from 'react';
import {FrameFacts, frameFacts} from './frameFacts';
import {FrameFactsChange} from './frameFactsChange';

export type HeldFrameFacts = {
  readonly facts: FrameFacts;
  readonly dispatch: (change: FrameFactsChange) => void;
};

export const FrameFactsContext = createContext<HeldFrameFacts>({
  facts: frameFacts.initial, dispatch: () => undefined
});
