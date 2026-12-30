import {createContext} from 'react';
import {FrameState, frameState} from './frameState';
import {FrameStateChange} from './frameStateChange';

export type HeldFrameState = {
  readonly state: FrameState;
  readonly dispatch: (change: FrameStateChange) => void;
};

export const FrameStateContext = createContext<HeldFrameState>({
  state: frameState.initial, dispatch: () => undefined
});
