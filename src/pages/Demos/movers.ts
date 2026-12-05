import {Path} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {Retiring} from './retiring';
import {retiredPace} from './DragAndDrop';
import {tableMoves} from './Tables';

export type Mover = {
  readonly movedFrom: (pathname: string, params: URLSearchParams, hash: string) => Maybe<Path>;
  readonly retired: Retiring;
};

export const movers: readonly Mover[] = [retiredPace, tableMoves];
