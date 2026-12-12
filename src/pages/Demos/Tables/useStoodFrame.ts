import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../Controls';
import {FrameHeard, frameHeard, useFramedTableTold} from './Frame';

export const useStoodFrame = (): Maybe<FrameHeard> => {
  const {world} = useControls();
  const {heard} = useFramedTableTold();
  return world === 'vanilla' && frameHeard.hasStood(heard) ? some(heard) : nothing();
};
