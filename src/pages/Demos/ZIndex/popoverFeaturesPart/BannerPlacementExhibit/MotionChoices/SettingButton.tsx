import {FC, PropsWithChildren} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {DemoButton} from '@pages/Demos/DemoButton';
import {bannerSettings, SettingName} from '../bannerSettings';

type SettingButtonProps = {name: SettingName; value: string};

export const SettingButton: FC<PropsWithChildren<SettingButtonProps>> = ({name, value, children}) => {
  const {keep, without, ...chosen} = useDecodedSearchParams(bannerSettings.decoders);
  const emptyFills = Object.fromEntries(maybe(bannerSettings.filledWith[name]).orElse([])
    .filter(([setting]) => not(has(chosen[setting]))));
  const hydrated = useHydration();
  return <DemoButton type="button" aria-pressed={chosen[name] === value}
    disabled={not(hydrated)} className="button card-pressable ink attentive paragraph pressed-filled" onClick={() => chosen[name] === value
      ? without([name, ...maybe(bannerSettings.emptiedWith[name]).orElse([])])
      : keep({...emptyFills, [name]: value})}>
    {children}
  </DemoButton>;
};
