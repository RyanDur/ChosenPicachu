import {has} from '@ryandur/sand';
import {travel} from '@components/DragSortableTable/model';
import {TableContext} from './context';

type Carrier = Pick<TableContext, 'store' | 'moved' | 'dropped'>;

const follow = (holder: HTMLElement, {store, moved, dropped}: Carrier): void => {
  (['pointermove', 'lostpointercapture'] as const).forEach(traveling => holder.addEventListener(traveling, event =>
    has(store.state.drag) ? travel.pointer(moved, dropped)(event) : undefined));
  (['pointerup', 'pointercancel'] as const).forEach(ending => holder.addEventListener(ending, () => dropped()));
};

export const carry = {follow};
