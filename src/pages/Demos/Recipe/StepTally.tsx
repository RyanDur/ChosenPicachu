import {FC, useContext} from 'react';
import {StepsInTheFold} from './StepsInTheFold';

export const StepTally: FC = () => {
  const steps = useContext(StepsInTheFold);
  return steps > 0 && <p className="step-tally caption muted-ink">{steps === 1 ? '1 step' : `${steps} steps`}</p>;
};
