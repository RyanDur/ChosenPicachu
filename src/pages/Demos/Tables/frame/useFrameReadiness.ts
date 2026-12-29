import {useContext} from 'react';
import {FrameReadinessContext} from './frameReadinessContext';

export const useFrameReadiness = (): boolean => useContext(FrameReadinessContext);
