import {useContext} from 'react';
import {FrameHeardContext, HeldFrameHeard} from './frameHeardContext';

export const useFrameHeard = (): HeldFrameHeard => useContext(FrameHeardContext);
