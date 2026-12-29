import {FC} from 'react';
import {useStepCount} from './useStepCount';

export const StepTally: FC = () => {
  const steps = useStepCount();
  return steps > 0 && <p className="caption muted-ink">{steps === 1 ? '1 step' : `${steps} steps`}</p>;
};
