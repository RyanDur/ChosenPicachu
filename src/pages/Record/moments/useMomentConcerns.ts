import {ReactElement, useContext} from 'react';
import {MomentConcernsContext} from './momentConcernsContext';

type NamedConcerns = {
  whenNamed: (show: (concerns: string) => ReactElement) => ReactElement | null;
};

export const useMomentConcerns = (): NamedConcerns => {
  const concerns = useContext(MomentConcernsContext);
  return {whenNamed: show => concerns.map(show).orNull()};
};
