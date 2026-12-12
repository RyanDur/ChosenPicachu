import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartPage, chartsBook} from './charts-book';

type ShownPart = {
  whenShown: (pages: Record<ChartPage, ReactElement>, firstPart: ReactElement) => ReactElement;
};

const shown = (page: Maybe<ChartPage>): ShownPart => ({
  whenShown: (pages, firstPart) => page.map(shownPage => pages[shownPage]).orElse(firstPart)
});

export const useShownPart = (): ShownPart => shown(chartsBook.shownAt(useLocation().pathname));
