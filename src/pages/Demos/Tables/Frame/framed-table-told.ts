import {createContext} from 'react';
import {FrameHeard, frameHeard} from './frame-heard';
import {FrameHeardChange} from './frame-heard-change';

export type FramedTableTold = {
  readonly heard: FrameHeard;
  readonly dispatch: (change: FrameHeardChange) => void;
};

export const FramedTableTold = createContext<FramedTableTold>({heard: frameHeard.initial, dispatch: () => undefined});
