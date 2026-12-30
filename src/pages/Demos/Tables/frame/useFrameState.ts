import {useContext} from 'react';
import {FrameStateContext, HeldFrameState} from './frameStateContext';

export const useFrameState = (): HeldFrameState => useContext(FrameStateContext);
