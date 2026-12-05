import {FC} from 'react';
import {PageWithParts} from '../PageWithParts';
import {TablesIntroduction} from './Introduction';
import {Tutorials} from './Tutorials';
import {TutorialPage} from './TutorialPage';
import {useShownTutorial} from './useShownTutorial';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

const TabContents: FC = () => <PageWithParts>
  <TablesIntroduction/>
  <Tutorials/>
</PageWithParts>;

export const Room: FC = () => {
  const part = useShownPart();
  const tutorial = useShownTutorial();
  return tutorial.either(
    () => <TutorialPage/>,
    () => part.either(shown => <PartPage part={shown}/>, () => <TabContents/>));
};
