import {Motion, Origin} from '../../../Controls';
import {Sample} from '../../../Recipe';
import keepAnimated from '../../KeepAnimatedList.tsx?sample';
import keepStatic from '../../KeepStaticList.tsx?sample';
import hideAnimated from '../../HideAnimatedList.tsx?sample';
import hideStatic from '../../HideStaticList.tsx?sample';

export const listSources: Record<Origin, Record<Motion, Sample>> = {
  keep: {animated: keepAnimated, static: keepStatic},
  hide: {animated: hideAnimated, static: hideStatic}
};
