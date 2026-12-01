import {FC} from 'react';
import {PageWithParts} from '../PageWithParts';
import {TablesIntroduction} from './Introduction';
import {Tutorials} from './Tutorials';
import {TutorialPage} from './TutorialPage';
import {useShownTutorial} from './useShownTutorial';
import {ToMovedAddress} from './ToMovedAddress';
import {ToItsOwnAddress} from './ToItsOwnAddress';
import {ToLiveChoices} from '../ToLiveChoices';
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
  return useShownTutorial().either(
    () => <><ToItsOwnAddress/><TutorialPage/></>,
    () => part.either(
      shown => <><ToLiveChoices retired={retiredChoices}/><PartPage part={shown}/></>,
      () => <TabContents/>));
};
