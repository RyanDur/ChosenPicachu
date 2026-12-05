import {Origin} from '../../../Controls';
import {Sample} from '../../../Recipe';
import keepItemSource from '../../items/KeepItem.tsx?sample';
import hideItemSource from '../../items/HideItem.tsx?sample';

export const itemSources: Record<Origin, Sample> = {keep: keepItemSource, hide: hideItemSource};
