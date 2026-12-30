import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../../../readerSettings/useControls';
import {FrameFacts, frameFacts, useFrameFacts} from '../../frame';

export const useVanillaFrameFacts = (): Maybe<FrameFacts> => {
  const {world} = useControls();
  const {facts} = useFrameFacts();
  return world === 'vanilla' && frameFacts.hasStood(facts) ? some(facts) : nothing();
};
