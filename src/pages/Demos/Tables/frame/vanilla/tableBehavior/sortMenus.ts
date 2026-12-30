import {has, maybe, Maybe} from '@ryandur/sand';
import {Direction, ColumnLabel, TableColumn, sorting, tableActions} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from './mountedTable';
import {tableEvents} from './events';

const announce = (table: HTMLTableElement, column: string, sorted?: Direction): void => {
  mountedTable.columnHeaderOf(table, column).map(header => {
    if (has(sorted)) {
      header.setAttribute('aria-sort', sorted);
    } else {
      header.removeAttribute('aria-sort');
    }
  });
};

const sortOf = (columns: readonly TableColumn<ColumnLabel>[]): string =>
  columns.map(({name, sorted}) => has(sorted) ? `${name} ${sorted}` : '').join('');

const announceChanged = ({table, columns}: Pick<MountedTable, 'table' | 'columns'>, before: readonly TableColumn<ColumnLabel>[]): void => {
  if (sortOf(before) !== sortOf(columns())) {
    columns().forEach(({name, sorted}) => announce(table, name, sorted));
  }
};

const choose = ({table, store}: Pick<MountedTable, 'table' | 'store'>, column: string, chosen: Maybe<Direction>): void => {
  tableEvents.tell(table, 'sorted', {column, direction: chosen});
  store.dispatch(tableActions.sortChosen({column, direction: chosen}));
};

const choosing = (context: Pick<MountedTable, 'table' | 'store'>, column: string, item: HTMLButtonElement): void => {
  item.addEventListener('click', () => sorting.choiceOf(item.value)
    .map(choice => choose(context, column, sorting.directionOf(choice))));
};

const keepingTheColumnStill = (chrome: Element): void => {
  chrome.addEventListener('pointerdown', event => event.stopPropagation());
};

const wire = (context: Pick<MountedTable, 'table' | 'store'>, menu: HTMLElement): void => {
  maybe(menu.closest('th')).map(th => {
    menu.querySelectorAll('button').forEach(item => choosing(context, mountedTable.columnOfHeader(th), item));
    [menu, ...th.querySelectorAll('[data-sort-toggle]')].forEach(keepingTheColumnStill);
  });
};

export const sortMenus = {
  announce,
  announceChanged,
  choose,
  wire
};
