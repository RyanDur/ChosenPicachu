import {FC} from 'react';
import {has, maybe} from '@ryandur/sand';
import {bannerSettings, RoomTiming} from './bannerSettings';
import {travelWords} from './travelWords';
import {useChosenBanner} from './useChosenBanner';

const roomOpens: Record<RoomTiming, string> = {
  before: 'Its room opens first, then the banner slides in.',
  with: 'Its room opens while the banner slides in.'
};

export const BannerOutcome: FC = () => {
  const {lands, from, goes, room} = useChosenBanner();
  return <output className="paragraph bold" aria-label="what the banner did">The banner
    opens {bannerSettings.landingOr('in the middle', lands)} of the
    window{has(from) &&
    <span className="when-motion-allowed">, sliding in from the {from}</span>}, and stays until we press
    ×.{maybe(goes).map(travel =>
    ` Each Save adds a banner ${travelWords.placedBeside(travel)} the ones already up, until all four are.`).orElse('')}
  {has(from) && has(goes) && has(room) && <span className="when-motion-allowed"> {roomOpens[room]}</span>}</output>;
};
