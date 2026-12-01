import {FC, useEffect} from 'react';
import {bannerChange, useBannerDispatch} from '@banners';
import {useControls} from '../Controls';
import {PageWithParts} from '../PageWithParts';
import {ToLiveChoices} from '../ToLiveChoices';
import {retiredChoices} from './retired-choices';
import {ZIndexIntroduction} from './Introduction';
import {ThePile} from './ThePile';
import {WhatTheTabGives} from './WhatTheTabGives';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

const usePlacingTheBanners = (): void => {
  const {enter, stack} = useControls();
  const dispatchBanner = useBannerDispatch();

  useEffect(() => dispatchBanner(bannerChange.placed({enter, stack})),
    [dispatchBanner, enter, stack]);
  useEffect(() => () => dispatchBanner(bannerChange.unplaced()), [dispatchBanner]);
};

export const Room: FC = () => {
  usePlacingTheBanners();

  return <>
    <ToLiveChoices retired={retiredChoices}/>
    {useShownPart().either(
      part => <PartPage part={part}/>,
      () => <PageWithParts>
        <ZIndexIntroduction/>
        <ThePile/>
        <WhatTheTabGives/>
      </PageWithParts>)}
  </>;
};
