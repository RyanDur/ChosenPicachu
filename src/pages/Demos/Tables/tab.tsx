import {FC} from 'react';
import {not} from '@ryandur/sand';
import {PageWithParts} from '../PageWithParts';
import {TablesIntroduction} from './Introduction';
import {Tutorials} from './Tutorials';
import {TutorialPage} from './TutorialPage';
import {useShownTutorial} from './useShownTutorial';
import {ToMovedAddress} from './ToMovedAddress';
import {ToItsOwnAddress} from './ToItsOwnAddress';
import {useLiveChoices} from '../useLiveChoices';
import {retiredChoices} from './retired-choices';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

const TabContents: FC = () => <>
  <ToMovedAddress/>
  <PageWithParts>
    <TablesIntroduction/>
    <Tutorials/>
  </PageWithParts>
</>;

export const Room: FC = () => {
  const part = useShownPart();
  const tutorial = useShownTutorial();
  useLiveChoices(retiredChoices, tutorial.isNothing && not(part.isNothing));
  return tutorial.either(
    () => <><ToItsOwnAddress/><TutorialPage/></>,
    () => part.either(shown => <PartPage part={shown}/>, () => <TabContents/>));
};
