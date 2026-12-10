import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ChartPart, chartsBook} from './charts-book';

type ShownPart = {
  whenShown: (pageOf: (part: ChartPart) => Maybe<ReactElement>, introduction: ReactElement) => ReactElement;
};

const shown = (part: Maybe<ChartPart>): ShownPart => ({
  whenShown: (pageOf, introduction) => part.mBind(pageOf).orElse(introduction)
});

export const useShownPart = (): ShownPart => shown(chartsBook.shownAt(useLocation().pathname));
