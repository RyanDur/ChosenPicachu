import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartKind} from '../ReaderSettings';
import {ChartPart, chartsBook} from './charts-book';
import {chartKinds} from './chart-kinds';

type ChartPages = {
  chart: (kind: ChartKind) => ReactElement;
  tutorials: Record<Exclude<ChartPart, ChartKind>, () => ReactElement>;
};

type ShownPart = {
  whenShown: (pages: ChartPages, pageWithParts: ReactElement) => ReactElement;
};

const shown = (part: Maybe<ChartPart>): ShownPart => ({
  whenShown: ({chart, tutorials}, pageWithParts) => part
    .map(shownPart => chartKinds.is(shownPart) ? chart(shownPart) : tutorials[shownPart]())
    .orElse(pageWithParts)
});

export const useShownPart = (): ShownPart => shown(chartsBook.shownAt(useLocation().pathname));
