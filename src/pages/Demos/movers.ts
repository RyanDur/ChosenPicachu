import {Path} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {RetiredAsked, Retiring} from './retiring';
import {dragSortOldLinks} from './DragAndDrop';
import {tablesOldLinks} from './Tables';

export type Mover = {
  readonly movedFrom: (pathname: string, asked: RetiredAsked, hash: string) => Maybe<Path>;
  readonly retired: Retiring;
};

export const movers: readonly Mover[] = [dragSortOldLinks, tablesOldLinks];
