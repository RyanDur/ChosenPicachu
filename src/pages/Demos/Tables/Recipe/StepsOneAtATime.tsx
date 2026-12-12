import {FC, PropsWithChildren, useId} from 'react';
import {classes} from '@components';
import {CountedSteps, foldBarLook, foldCardLook, foldLook, StepTally} from '../../Recipe';
import './TablesStories.css';

export const StepsOneAtATime: FC<PropsWithChildren> = ({children}) => {
  const titleId = useId();
  return <details className={foldLook} aria-labelledby={titleId}>
    <CountedSteps>
      <summary className={foldBarLook}>
        <hgroup className={classes.of('steps-fold', foldCardLook)}>
          <h3 className="paragraph bold pretty-wrapped" id={titleId}>The steps, one at a time</h3>
          <StepTally/>
        </hgroup>
      </summary>
      {children}
    </CountedSteps>
  </details>;
};
