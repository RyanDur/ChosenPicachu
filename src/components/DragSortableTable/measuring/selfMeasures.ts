import {MeasureAction, measures} from '../model';
import {ownSizes} from './ownSizes';

const watched = (own: Element, resized: () => void): (() => void) => {
  const watcher = new ResizeObserver(resized);
  watcher.observe(own);
  return () => watcher.disconnect();
};

const header = (column: string, own: Element): MeasureAction =>
  measures.ofHeader({column, size: ownSizes.header(own)});

const name = (column: string, own: Element): MeasureAction =>
  measures.ofName({column, width: ownSizes.nameWidth(own)});

const sortControl = (column: string, own: Element): MeasureAction =>
  measures.ofControl({column, control: 'sort', width: ownSizes.width(own)});

const resizeControl = (column: string, own: Element): MeasureAction =>
  measures.ofControl({column, control: 'resize', width: ownSizes.width(own)});

export const selfMeasures = {watched, header, name, sortControl, resizeControl};
