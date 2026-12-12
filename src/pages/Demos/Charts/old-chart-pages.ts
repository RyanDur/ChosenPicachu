import {generatePath} from 'react-router';
import {Paths} from '@navigation';
import {ChartKind} from '../ReaderSettings';

const oldPageOf = (slug: string): string => `${generatePath(Paths.chartTutorial, {part: slug})}/`;

const firstPart = oldPageOf('draw-the-chart');

export const oldChartPages = {
  firstPart,
  of: (kind: ChartKind): string => oldPageOf(kind),
  all: [firstPart]
};
