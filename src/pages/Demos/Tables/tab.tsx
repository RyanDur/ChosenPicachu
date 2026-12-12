import {FC} from 'react';
import {TutorialPage} from './TutorialPage';
import {PartPage} from './PartPage';
import {useShownTablePage} from './useShownTablePage';

export const Room: FC = () => useShownTablePage().tutorialOrPart(
  () => <TutorialPage/>,
  part => <PartPage part={part}/>);
