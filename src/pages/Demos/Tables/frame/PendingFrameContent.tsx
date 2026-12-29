import {FC, PropsWithChildren, useContext} from 'react';
import {not} from '@ryandur/sand';
import {FrameStood} from './frameStood';

export const PendingFrameContent: FC<PropsWithChildren> = ({children}) => not(useContext(FrameStood)) && children;
