import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';
import {Tutorial} from './tutorial-pages';
import {useShownTutorial} from './useShownTutorial';

type ShownTablePage = {
  tutorialOrPart: (tutorial: () => ReactElement, part: () => ReactElement) => ReactElement;
};

const shownTablePage = (tutorial: Maybe<Tutorial>): ShownTablePage => ({
  tutorialOrPart: (asTutorial, asPart) => tutorial.either(asTutorial, asPart)
});

export const useShownTablePage = (): ShownTablePage => shownTablePage(useShownTutorial());
