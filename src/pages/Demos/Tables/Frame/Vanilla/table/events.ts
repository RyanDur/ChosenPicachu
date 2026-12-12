import type {ColumnLanded, ColumnMoved, RowCarriedHome, RowLanded, RowMoved, Sorted} from '@components/DragSortableTable';

declare global {
  // augmenting the event map only works through interface merging — a type alias cannot merge
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface HTMLElementEventMap {
    'column-moved': CustomEvent<ColumnMoved>;
    'column-landed': CustomEvent<ColumnLanded>;
    'row-moved': CustomEvent<RowMoved>;
    'row-landed': CustomEvent<RowLanded>;
    'row-carried-home': CustomEvent<RowCarriedHome>;
    'sorted': CustomEvent<Sorted>;
  }
}

type TableEvent = 'column-moved' | 'column-landed' | 'row-moved' | 'row-landed' | 'row-carried-home' | 'sorted';

export const tell = <Type extends TableEvent>(table: HTMLElement, type: Type, detail: HTMLElementEventMap[Type]['detail']): void => {
  table.dispatchEvent(new CustomEvent(type, {detail}));
};
