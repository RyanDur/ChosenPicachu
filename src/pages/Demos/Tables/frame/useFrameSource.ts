import {useContext} from 'react';
import {FrameSource, FrameSourceContext} from './frameSourceContext';

export const useFrameSource = (): FrameSource => useContext(FrameSourceContext);
