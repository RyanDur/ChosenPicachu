import {FC, PropsWithChildren, useContext} from 'react';
import {FrameStood} from './frameStood';

export const ReadyFrameGate: FC<PropsWithChildren> = ({children}) => useContext(FrameStood) && children;
