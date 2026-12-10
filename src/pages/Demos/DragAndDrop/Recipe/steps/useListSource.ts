import {Origin, useControls} from '../../../Controls';
import {Sample} from '../../../Recipe';
import keepingList from '../../KeepingList.tsx?sample';
import hidingList from '../../HidingList.tsx?sample';

const listSources: Record<Origin, Sample> = {keep: keepingList, hide: hidingList};

export const useListSource = (): Sample => listSources[useControls().origin];
