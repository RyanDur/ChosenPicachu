import {Origin, useControls} from '../../../Controls';
import {Sample} from '../../../Recipe';
import keepAnimated from '../../KeepAnimatedList.tsx?sample';
import hideAnimated from '../../HideAnimatedList.tsx?sample';

const listSources: Record<Origin, Sample> = {keep: keepAnimated, hide: hideAnimated};

export const useListSource = (): Sample => listSources[useControls().origin];
