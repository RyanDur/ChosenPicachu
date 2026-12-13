import {FC, PropsWithChildren, useContext} from 'react';
import {not} from '@ryandur/sand';
import {FrameStood} from './frame-stood';

export const UntilTheFrameStands: FC<PropsWithChildren> = ({children}) => not(useContext(FrameStood)) && children;
