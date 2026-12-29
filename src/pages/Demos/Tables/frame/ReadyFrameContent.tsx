import {FC, PropsWithChildren, useContext} from 'react';
import {FrameStood} from './frameStood';

export const ReadyFrameContent: FC<PropsWithChildren> = ({children}) => useContext(FrameStood) && children;
