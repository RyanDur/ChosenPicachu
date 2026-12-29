import {FC} from 'react';
import {TutorialPage} from './TutorialPage';
import {PartPage} from './PartPage';
import {useShownTablePage} from './partPages';

export const Room: FC = () => useShownTablePage().tutorialOrPart(
  () => <TutorialPage/>,
  () => <PartPage/>);
