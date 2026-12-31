import {FC} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {DemoButton} from '@pages/Demos/DemoButton';
import {bannerSettings, Landing} from './bannerSettings';

type Place = {name: string; landing?: Landing};

const places: readonly Place[] = [
  ...bannerSettings.landings.slice(0, 4).map(landing => ({name: bannerSettings.landingNames[landing], landing})),
  {name: 'in the middle'},
  ...bannerSettings.landings.slice(4).map(landing => ({name: bannerSettings.landingNames[landing], landing}))
];

export const LandingChoice: FC = () => {
  const {'demos-banner-lands': lands, keep, without} = useDecodedSearchParams(bannerSettings.decoders);
  const hydrated = useHydration();
  return <fieldset className="lands borderless">
    <legend className="lands-label caption uppercase">It lands</legend>
    {places.map(({name, landing}) => <DemoButton type="button" key={name} aria-label={name}
      aria-pressed={lands === landing} disabled={not(hydrated)}
      className="lands-cell card hairline-outline pressed-filled ink attentive reachable"
      onClick={() => maybe(landing).either(
        chosen => chosen === lands
          ? without(['demos-banner-lands'])
          : keep({'demos-banner-lands': chosen}),
        () => maybe(lands).map(() => without(['demos-banner-lands'])))}/>)}
    <output className="lands-name caption">{bannerSettings.landingOr('', lands)}</output>
  </fieldset>;
};
