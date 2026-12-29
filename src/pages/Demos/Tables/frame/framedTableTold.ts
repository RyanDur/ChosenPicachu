import {createContext} from 'react';
import {FrameHeard, frameHeard} from './frameHeard';
import {FrameHeardChange} from './frameHeardChange';

export type FramedTableTold = {
  readonly heard: FrameHeard;
  readonly dispatch: (change: FrameHeardChange) => void;
};

export const FramedTableTold = createContext<FramedTableTold>({heard: frameHeard.initial, dispatch: () => undefined});
