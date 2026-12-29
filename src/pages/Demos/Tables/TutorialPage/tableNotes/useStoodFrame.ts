import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../../../readerSettings/useControls';
import {FrameHeard, frameHeard, useFrameHeard} from '../../frame';

export const useStoodFrame = (): Maybe<FrameHeard> => {
  const {world} = useControls();
  const {heard} = useFrameHeard();
  return world === 'vanilla' && frameHeard.hasStood(heard) ? some(heard) : nothing();
};
