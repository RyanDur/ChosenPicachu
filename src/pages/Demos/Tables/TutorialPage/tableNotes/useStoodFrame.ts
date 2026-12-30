import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../../../readerSettings/useControls';
import {FrameState, frameState, useFrameState} from '../../frame';

export const useStoodFrame = (): Maybe<FrameState> => {
  const {world} = useControls();
  const {state} = useFrameState();
  return world === 'vanilla' && frameState.hasStood(state) ? some(state) : nothing();
};
