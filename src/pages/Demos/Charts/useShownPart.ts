import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartPart, chartsBook} from './charts-book';

type ShownPart = {
  whenShown: (pages: Record<ChartPart, () => ReactElement>, pageWithParts: ReactElement) => ReactElement;
};

const shown = (part: Maybe<ChartPart>): ShownPart => ({
  whenShown: (pages, pageWithParts) => part.map(shownPart => pages[shownPart]()).orElse(pageWithParts)
});

export const useShownPart = (): ShownPart => shown(chartsBook.shownAt(useLocation().pathname));
