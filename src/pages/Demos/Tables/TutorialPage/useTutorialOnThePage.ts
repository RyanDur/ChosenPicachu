import {ReactElement} from 'react';
import {Tutorial} from '../tutorialPages';
import {useShownTutorial} from '../useShownTutorial';

export type TutorialOnThePage = {
  whenShown: (show: (tutorial: Tutorial) => ReactElement) => ReactElement | null;
};

export const useTutorialOnThePage = (): TutorialOnThePage => {
  const tutorial = useShownTutorial();
  return {whenShown: show => tutorial.map(show).orNull()};
};
