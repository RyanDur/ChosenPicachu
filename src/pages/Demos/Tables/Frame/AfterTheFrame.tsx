import {FC, PropsWithChildren} from 'react';
import {frameHeard} from './frame-heard';
import {useFramedTableTold} from './useFramedTableTold';

export const AfterTheFrame: FC<PropsWithChildren> = ({children}) =>
  frameHeard.hasStood(useFramedTableTold().heard) && children;
