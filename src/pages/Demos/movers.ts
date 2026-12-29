import {Path} from 'react-router';
import {Maybe} from '@ryandur/sand';
import type {DecodedChoices} from '@navigation/searchParams';
import type {Address} from './readerSettings';
import {Retiring} from './retiring';
import {dragSortOldLinks} from './DragAndDrop';
import {tablesOldLinks} from './Tables';
import {chartsOldLinks} from './Charts';

export type Mover = {
  readonly movedFrom: (
    pathname: string, decoded: DecodedChoices, hash: string, namesAsWritten: ReadonlySet<string>
  ) => Maybe<Path>;
  readonly choicesImpliedAt: (pathname: string) => Partial<Address>;
  readonly retired: Retiring;
};

export const movers: readonly Mover[] = [dragSortOldLinks, tablesOldLinks, chartsOldLinks];
