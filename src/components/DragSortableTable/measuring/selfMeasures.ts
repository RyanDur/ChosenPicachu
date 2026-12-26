import {MeasureAction, measures} from '../model';
import {ownSizes} from './ownSizes';

const watched = (part: Element, resized: () => void): (() => void) => {
  const watcher = new ResizeObserver(resized);
  watcher.observe(part, {box: 'border-box'});
  return () => watcher.disconnect();
};

const header = (column: string, cell: Element): MeasureAction =>
  measures.ofHeader({column, size: ownSizes.header(cell)});

const name = (column: string, nameSpan: Element): MeasureAction =>
  measures.ofName({column, width: ownSizes.nameWidth(nameSpan)});

const sortControl = (column: string, toggle: Element): MeasureAction =>
  measures.ofControl({column, control: 'sort', width: ownSizes.width(toggle)});

const resizeControl = (column: string, button: Element): MeasureAction =>
  measures.ofControl({column, control: 'resize', width: ownSizes.width(button)});

export const selfMeasures = {watched, header, name, sortControl, resizeControl};
