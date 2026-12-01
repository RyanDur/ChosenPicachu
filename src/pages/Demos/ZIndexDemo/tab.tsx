import {FC, useEffect} from 'react';
import {bannerChange, unplaced, useBannerDispatch} from '@banners';
import {useControls} from '../Controls';
import {PageWithParts} from '../PageWithParts';
import {ZIndexIntroduction} from './Introduction';
import {ThePile} from './ThePile';
import {WhatTheTabGives} from './WhatTheTabGives';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

const usePlacingTheBanners = (): void => {
  const {enter, stack} = useControls();
  const dispatchBanner = useBannerDispatch();

  useEffect(() => dispatchBanner(bannerChange.placed({...unplaced, enter, stack})),
    [dispatchBanner, enter, stack]);
  useEffect(() => () => dispatchBanner(bannerChange.unplaced()), [dispatchBanner]);
};

export const Room: FC = () => {
  usePlacingTheBanners();

  return useShownPart().either(
    part => <PartPage part={part}/>,
    () => <PageWithParts>
      <ZIndexIntroduction/>
      <ThePile/>
      <WhatTheTabGives/>
    </PageWithParts>);
};
