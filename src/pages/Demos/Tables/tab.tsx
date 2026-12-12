import {FC} from 'react';
import {TutorialPage} from './TutorialPage';
import {useShownTutorial} from './useShownTutorial';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';
import {tableParts} from './part-pages';

export const Room: FC = () => {
  const part = useShownPart();
  const tutorial = useShownTutorial();
  return tutorial.either(
    () => <TutorialPage/>,
    () => <PartPage part={part.orElse(tableParts.inOrder[0])}/>);
};
