import {FC, PropsWithChildren, useContext} from 'react';
import {FrameStood} from './frameStood';

export const AfterTheFrame: FC<PropsWithChildren> = ({children}) => useContext(FrameStood) && children;
