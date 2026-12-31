import {FC} from 'react';
import {has} from '@ryandur/sand';
import {ResultLine} from '@pages/Demos/Exhibit';
import {RoomTiming} from '../bannerSettings';
import {useChosenBanner} from '../useChosenBanner';

const roomWaits: Record<RoomTiming, string> = {
  before: 'Here an arriving banner waits 0.3s for its room to open. For a banner that leaves, the delays swap: the ' +
    'room waits 0.6s for the slide.',
  with: 'Here neither waits, so the banners already up move while the new one is still on its way.'
};

export const RoomNote: FC = () => {
  const {from, goes, room} = useChosenBanner();
  return has(goes) && has(room) &&
    <ResultLine label="Its room:">each item is a grid of three tracks, the banner’s room between two
      half gaps. Open, they are half a gap, 1fr and half a gap; closed, they are 0, 0fr and 0. The p is what
      the track opens and closes, so the card’s look sits on a span inside it; a track can’t close past its item’s
      own padding and border. The p also wears clipped-at-its-shadow, a clip-path that cuts off whatever its
      closing track leaves outside the p, except the shadow’s own reach, so a closing banner’s words never spill
      over its neighbors.{has(from) && ' The track and the translate are two properties in one transition, so ' +
      `each can have its own delay. ${roomWaits[room]}`}
    </ResultLine>;
};
