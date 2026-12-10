import {FC, PropsWithChildren, useId} from 'react';
import {CountedSteps, foldBarLook, foldCardLook, foldLook, StepTally, useRanks} from '../../Recipe';

export const StepsOneAtATime: FC<PropsWithChildren> = ({children}) => {
  const {story: Title} = useRanks();
  const titleId = useId();
  return <details className={foldLook} aria-labelledby={titleId}>
    <CountedSteps>
      <summary className={foldBarLook}>
        <hgroup className={foldCardLook}>
          <Title className="paragraph bold pretty-wrapped" id={titleId}>The steps, one at a time</Title>
          <StepTally/>
        </hgroup>
      </summary>
      {children}
    </CountedSteps>
  </details>;
};
