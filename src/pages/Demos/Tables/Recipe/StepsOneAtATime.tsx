import {FC, PropsWithChildren, useId} from 'react';
import {classes} from '@components';
import {CountedSteps, foldBarLook, foldCardLook, foldLook, StepTally, useRanks} from '../../Recipe';
import './TablesStories.css';

export const StepsOneAtATime: FC<PropsWithChildren> = ({children}) => {
  const {story: StepsHeading} = useRanks();
  const titleId = useId();
  return <details className={foldLook} aria-labelledby={titleId}>
    <CountedSteps>
      <summary className={foldBarLook}>
        <hgroup className={classes.of('steps-fold', foldCardLook)}>
          <StepsHeading className="paragraph bold pretty-wrapped" id={titleId}>The steps, one at a time</StepsHeading>
          <StepTally/>
        </hgroup>
      </summary>
      {children}
    </CountedSteps>
  </details>;
};
