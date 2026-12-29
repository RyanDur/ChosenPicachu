import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../useControls';
import {FrameHeard, frameHeard, useFramedTableTold} from './frame';

export const useStoodFrame = (): Maybe<FrameHeard> => {
  const {world} = useControls();
  const {heard} = useFramedTableTold();
  return world === 'vanilla' && frameHeard.hasStood(heard) ? some(heard) : nothing();
};
