import {Maybe, nothing, some} from '@ryandur/sand';
import {useControls} from '../../../readerSettings/useControls';
import {worldBuild} from '../../builds';
import {FrameFacts, frameFacts, useFrameFacts} from '../../frame';

export const useShownFrameFacts = (): Maybe<FrameFacts> => {
  const {world} = useControls();
  const {facts} = useFrameFacts();
  return worldBuild.of<Maybe<FrameFacts>>(world, {
    react: () => nothing(),
    vanilla: () => frameFacts.hasStood(facts) ? some(facts) : nothing()
  });
};
