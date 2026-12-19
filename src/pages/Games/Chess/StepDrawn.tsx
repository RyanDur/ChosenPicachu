import {FC} from 'react';
import './StepDrawn.css';

type Props = {readonly drawn: string};

export const StepDrawn: FC<Props> = ({drawn}) =>
  <svg className="step-drawn club-stroked" viewBox="0 0 24 24" aria-hidden="true"><path d={drawn}/></svg>;
