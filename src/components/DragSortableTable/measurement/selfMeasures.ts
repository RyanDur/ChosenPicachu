import {MeasureAction, measures} from '../model';
import {ownSizes} from './ownSizes';

const watched = (part: Element, measured: () => void): (() => void) => {
  measured();
  const watcher = new ResizeObserver(measured);
  watcher.observe(part, {box: 'border-box'});
  return () => watcher.disconnect();
};

const header = (column: string, cell: Element): MeasureAction =>
  measures.ofHeader({column, size: ownSizes.header(cell)});

const sortControl = (column: string, toggle: Element): MeasureAction =>
  measures.ofControl({column, control: 'sort', width: ownSizes.width(toggle)});

const resizeControl = (column: string, button: Element): MeasureAction =>
  measures.ofControl({column, control: 'resize', width: ownSizes.width(button)});

const rowHeader = ({column, row}: {column: string; row: string}, cell: Element): MeasureAction =>
  measures.ofRowHeader({column, row, paddingBefore: ownSizes.paddingBefore(cell), height: ownSizes.height(cell)});

const rowGrip = (column: string, grip: Element): MeasureAction =>
  measures.ofRowGrip({column, width: ownSizes.width(grip)});

const table = (pressed: Element): MeasureAction => measures.ofTable({box: ownSizes.box(pressed)});

export const selfMeasures = {watched, header, sortControl, resizeControl, rowHeader, rowGrip, table};
