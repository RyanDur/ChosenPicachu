import type {OldLinks} from '../oldLinks';
import {dragSortOldLinks} from '../DragAndDrop';
import {tablesOldLinks} from '../Tables/oldLinks';
import {chartsOldLinks} from '../Charts';

export const tabOldLinks: readonly OldLinks[] = [dragSortOldLinks, tablesOldLinks, chartsOldLinks];
