import {FC, PropsWithChildren} from 'react';
import {FoldBar, FoldedSteps, StepTally, Stories, useRanks} from '../../Recipe';
import {ToldInAStory, tableTutorials} from '../tutorial-pages';

export const StepsOneAtATime: FC<PropsWithChildren<{tutorial: ToldInAStory}>> = ({tutorial, children}) => {
  const {story: Title} = useRanks();
  const titleId = tableTutorials.storyIdOf(tutorial);
  return <Stories>
    <FoldedSteps titleId={titleId}>
      <FoldBar>
        <Title className="paragraph bold" id={titleId}>The steps, one at a time</Title>
        <StepTally/>
      </FoldBar>
      {children}
    </FoldedSteps>
  </Stories>;
};
