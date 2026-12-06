import {Path} from 'react-router';
import {Maybe} from '@ryandur/sand';
import type {ChoicesAsWritten} from '@navigation/search-params';
import {Retiring} from './retiring';
import {dragSortOldLinks} from './DragAndDrop';
import {tablesOldLinks} from './Tables';

export type Mover = {
  readonly movedFrom: (pathname: string, asked: ChoicesAsWritten, hash: string) => Maybe<Path>;
  readonly retired: Retiring;
};

export const movers: readonly Mover[] = [dragSortOldLinks, tablesOldLinks];
