import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';

export type ShownPart<Part> = {
  partOrTab: (asPart: () => ReactElement, asTab: () => ReactElement) => ReactElement;
  whenShown: (show: (part: Part) => ReactElement) => ReactElement | null;
};

export const shownPart = <Part>(part: Maybe<Part>): ShownPart<Part> => ({
  partOrTab: (asPart, asTab) => part.either(asPart, asTab),
  whenShown: show => part.map(show).orNull()
});
