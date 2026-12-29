import {FC, PropsWithChildren, useContext} from 'react';
import {FrameStood} from './frameStood';

export const FrameReady: FC<PropsWithChildren> = ({children}) => useContext(FrameStood) && children;
