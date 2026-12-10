import {FC, useContext} from 'react';
import {StepsCounted} from './StepsCounted';

export const StepTally: FC = () => {
  const steps = useContext(StepsCounted);
  return steps > 0 && <p className="step-tally caption muted-ink">{steps === 1 ? '1 step' : `${steps} steps`}</p>;
};
