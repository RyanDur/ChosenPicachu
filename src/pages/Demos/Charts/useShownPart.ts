import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartPage, chartsBook} from './charts-book';

type ShownChartPart = {
  partOrFirst: (pages: Record<ChartPage, ReactElement>, firstPart: ReactElement) => ReactElement;
};

const shown = (page: Maybe<ChartPage>): ShownChartPart => ({
  partOrFirst: (pages, firstPart) => page.map(shownPage => pages[shownPage]).orElse(firstPart)
});

export const useShownPart = (): ShownChartPart => shown(chartsBook.shownAt(useLocation().pathname));
