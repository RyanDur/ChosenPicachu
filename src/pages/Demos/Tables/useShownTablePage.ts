import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';
import {Tutorial} from './tutorial-pages';
import {TablePart, tableParts} from './part-pages';
import {useShownTutorial} from './useShownTutorial';
import {useShownPart} from './useShownPart';

type ShownTablePage = {
  tutorialOrPart: (tutorial: () => ReactElement, part: (shown: TablePart) => ReactElement) => ReactElement;
};

const shownTablePage = (tutorial: Maybe<Tutorial>, part: Maybe<TablePart>): ShownTablePage => ({
  tutorialOrPart: (asTutorial, asPart) =>
    tutorial.either(asTutorial, () => asPart(part.orElse(tableParts.inOrder[0])))
});

export const useShownTablePage = (): ShownTablePage => shownTablePage(useShownTutorial(), useShownPart());
