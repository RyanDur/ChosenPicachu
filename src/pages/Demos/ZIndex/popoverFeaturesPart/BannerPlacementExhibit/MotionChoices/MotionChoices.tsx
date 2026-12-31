import {FC} from 'react';
import {bannerSettings, RoomTiming} from '../bannerSettings';
import {edgeBanners} from '../edgeBanners';
import {SettingButton} from './SettingButton';
import {travelWords} from '../travelWords';

const timingNames: Record<RoomTiming, string> = {before: 'before the slide', with: 'with the slide'};

export const MotionChoices: FC = () => <>
  <fieldset className="choices borderless">
    <legend className="choices-label caption uppercase">It comes from the</legend>
    {bannerSettings.sides.map(side => <SettingButton key={side} name="demos-banner-from" value={side}>{side}</SettingButton>)}
  </fieldset>
  <fieldset className="choices borderless">
    <legend className="choices-label caption uppercase">A new banner goes</legend>
    {edgeBanners.travels.map(travel =>
      <SettingButton key={travel} name="demos-banner-goes" value={travel}>{travelWords.names[travel]}</SettingButton>)}
  </fieldset>
  <fieldset className="choices borderless">
    <legend className="choices-label caption uppercase">Its room opens</legend>
    {bannerSettings.timings.map(timing =>
      <SettingButton key={timing} name="demos-banner-room" value={timing}>{timingNames[timing]}</SettingButton>)}
  </fieldset>
</>;
