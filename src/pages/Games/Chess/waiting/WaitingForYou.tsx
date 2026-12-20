import {FC} from 'react';
import {useWaiting} from './useWaiting';

const elsewhere = 'Challenges arrive in the other tab where this site is open.';

export const WaitingForYou: FC = () =>
  useWaiting().isHeardInAnotherTab && <p className="paragraph muted-ink">{elsewhere}</p>;
