import {ReactElement} from 'react';
import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {ZIndexPart, zIndexParts} from './part-pages';

type ShownPart = {
  either: (asPart: () => ReactElement, asTab: () => ReactElement) => ReactElement;
  whenShown: (show: (part: ZIndexPart) => ReactElement) => ReactElement | null;
};

const shown = (part: Maybe<ZIndexPart>): ShownPart => ({
  either: (asPart, asTab) => part.either(asPart, asTab),
  whenShown: show => part.map(show).orNull()
});

export const useShownPart = (): ShownPart => shown(zIndexParts.shownAt(useLocation().pathname));
