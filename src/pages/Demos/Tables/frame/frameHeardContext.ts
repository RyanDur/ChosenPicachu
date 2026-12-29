import {createContext} from 'react';
import {FrameHeard, frameHeard} from './frameHeard';
import {FrameHeardChange} from './frameHeardChange';

export type HeldFrameHeard = {
  readonly heard: FrameHeard;
  readonly dispatch: (change: FrameHeardChange) => void;
};

export const FrameHeardContext = createContext<HeldFrameHeard>({heard: frameHeard.initial, dispatch: () => undefined});
