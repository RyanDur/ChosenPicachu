import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {AccordionPart, accordionParts} from './part-pages';

type ShownPart = {
  either: (asPart: () => ReactElement, asTab: () => ReactElement) => ReactElement;
  whenShown: (show: (part: AccordionPart) => ReactElement) => ReactElement | null;
};

const shown = (part: Maybe<AccordionPart>): ShownPart => ({
  either: (asPart, asTab) => part.either(asPart, asTab),
  whenShown: show => part.map(show).orNull()
});

export const useShownPart = (): ShownPart => shown(accordionParts.shownAt(useLocation().pathname));
