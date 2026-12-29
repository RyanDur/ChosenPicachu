import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {useFrameReadiness} from './useFrameReadiness';

export const PendingFrameGate: FC<PropsWithChildren> = ({children}) => not(useFrameReadiness()) && children;
