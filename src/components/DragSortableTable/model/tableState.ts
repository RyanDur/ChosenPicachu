import {Direction, SortKey} from './sorting';
import {ResizableColumns} from './columnResizes';
import {CurrentDrag} from './drags';
import {CurrentReport} from './report';
import {Traces} from './traces';

export type ColumnLabel = {
  readonly label: string;
};

export type TableColumn<C> = {
  readonly name: string;
  readonly data: C;
  readonly sorted?: Direction;
};

export type TableRow = {
  readonly key: string;
  readonly values: Readonly<Partial<Record<string, SortKey>>>;
};

export type TableState = ResizableColumns & CurrentDrag & Traces & CurrentReport;

const resting: TableState = {columnTraces: {}, rowTraces: {}, floors: {}};

export type TableView = {
  readonly state: TableState;
  readonly columns: readonly TableColumn<ColumnLabel>[];
  readonly rows: readonly TableRow[];
};

export const tableState = {
  resting
};
