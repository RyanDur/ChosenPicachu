import {FC, useEffect} from 'react';
import {bannerChange, useBannerDispatch} from '@banners';
import {useControls} from '../readerSettings/useControls';
import {PartsLayout} from '../PartsLayout';
import {PileExhibit} from './PileExhibit';
import {ZIndexIntroduction} from './ZIndexIntroduction';
import {PartPage} from './PartPage';
import {useShownPart} from './useShownPart';

const usePlacingTheBanners = (): void => {
  const {enter, stack} = useControls();
  const dispatchBanner = useBannerDispatch();

  useEffect(() => dispatchBanner(bannerChange.placed({placement: {enter, stack}})),
    [dispatchBanner, enter, stack]);
  useEffect(() => () => dispatchBanner(bannerChange.unplaced()), [dispatchBanner]);
};

export const Room: FC = () => {
  usePlacingTheBanners();

  return useShownPart().partOrTab(
    () => <PartPage/>,
    () => <PartsLayout>
      <header className="tab-introduction">
        <p className="paragraph">A z-index moves a box in front of the boxes it overlaps, or behind them. A menu
          that should open over a card is the usual reason to reach for one. I wrote this tab for the developer
          whose menu opened under the card instead.</p>
      </header>
      <PileExhibit/>
      <ZIndexIntroduction/>
    </PartsLayout>);
};
