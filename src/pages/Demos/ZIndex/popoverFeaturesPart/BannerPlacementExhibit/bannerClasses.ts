import {has} from '@ryandur/sand';
import {classes} from '@components';
import {BannerSettings, Landing, RoomTiming, Side} from './bannerSettings';
import {Travel} from './edgeBanners';

const placed = (lands?: Landing): string => classes.of('saved', has(lands) && `lands-${lands}`);

const single = ({lands, from}: BannerSettings): string =>
  classes.of(placed(lands), has(from) && `slides from-${from}`);

const list = ({lands, from, room}: BannerSettings, travel: Travel): string =>
  classes.of(placed(lands), has(from) && `from-${from}`, `goes-${travel}`, has(room) && `room-${room}`);

const item = (from?: Side): string => classes.of('banner-item', has(from) && 'sliding-item');

const fold = (room?: RoomTiming): string => classes.of('banner-fold', has(room) && 'clipped-at-its-shadow');

export const bannerClasses = {single, list, item, fold};
