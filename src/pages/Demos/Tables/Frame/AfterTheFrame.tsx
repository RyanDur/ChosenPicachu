import {FC, PropsWithChildren, useContext} from 'react';
import {FrameStood} from './frame-stood';

export const AfterTheFrame: FC<PropsWithChildren> = ({children}) => useContext(FrameStood) && children;
