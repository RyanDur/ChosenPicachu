import {FC, useContext} from 'react';
import {StepCountContext} from './stepCountContext';

export const StepTally: FC = () => {
  const steps = useContext(StepCountContext);
  return steps > 0 && <p className="caption muted-ink">{steps === 1 ? '1 step' : `${steps} steps`}</p>;
};
