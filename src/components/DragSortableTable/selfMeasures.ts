import {MeasureAction, measures, ownSizes} from './model';

const watched = (own: Element, resized: () => void): (() => void) => {
  const watcher = new ResizeObserver(resized);
  watcher.observe(own);
  return () => watcher.disconnect();
};

const header = (column: string, own: Element): MeasureAction =>
  measures.headerMeasured({column, size: ownSizes.header(own)});

const name = (column: string, own: Element): MeasureAction =>
  measures.nameMeasured({column, width: ownSizes.nameWidth(own)});

const sortControl = (column: string, own: Element): MeasureAction =>
  measures.controlMeasured({column, control: 'sort', width: ownSizes.width(own)});

const resizeControl = (column: string, own: Element): MeasureAction =>
  measures.controlMeasured({column, control: 'resize', width: ownSizes.width(own)});

export const selfMeasures = {watched, header, name, sortControl, resizeControl};
