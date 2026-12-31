import {FC} from 'react';
import {classes} from '@components';
import {DemoButton} from '@pages/Demos/DemoButton';
import {bannerClasses} from '../bannerClasses';
import {useChosenBanner} from '../useChosenBanner';

export const SingleBanner: FC<{id: string}> = ({id}) =>
  <p id={id} popover="manual" className={classes.of(bannerClasses.single(useChosenBanner()), 'wrapping-row mint-raised caption')}>
    <span>Saved.</span>
    <DemoButton type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="dismiss Saved."
      className="little-button button badged-pressable attentive">×</DemoButton>
  </p>;
