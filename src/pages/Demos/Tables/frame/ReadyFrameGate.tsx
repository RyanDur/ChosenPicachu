import {FC, PropsWithChildren} from 'react';
import {useFrameReadiness} from './useFrameReadiness';

export const ReadyFrameGate: FC<PropsWithChildren> = ({children}) => useFrameReadiness() && children;
