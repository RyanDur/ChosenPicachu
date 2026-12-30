import {createContext} from 'react';
import {FrameFacts, frameFacts} from './frameFacts';
import {FrameFactsChange} from './frameFactsChange';

export type HeldFrameFacts = {
  readonly state: FrameFacts;
  readonly dispatch: (change: FrameFactsChange) => void;
};

export const FrameFactsContext = createContext<HeldFrameFacts>({
  state: frameFacts.initial, dispatch: () => undefined
});
