import {FC} from 'react';
import {has} from '@ryandur/sand';
import {ResultLine} from '@pages/Demos/Exhibit';
import {useChosenBanner} from '../useChosenBanner';

export const TabOrderNote: FC = () => {
  const {goes} = useChosenBanner();
  return <ResultLine label="Tab order:">the little page, Save, then {has(goes)
    ? 'the × of each open banner' : 'the banner’s × while it is open'}, then Open. The {has(goes)
    ? 'banners sit after their' : 'banner sits after its'} button in the code.</ResultLine>;
};
