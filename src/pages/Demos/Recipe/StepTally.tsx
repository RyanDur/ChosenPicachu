import {FC, useContext} from 'react';
import {StepCount} from './StepCount';

export const StepTally: FC = () => {
  const steps = useContext(StepCount);
  return steps > 0 && <p className="step-tally caption muted-ink">{steps === 1 ? '1 step' : `${steps} steps`}</p>;
};
