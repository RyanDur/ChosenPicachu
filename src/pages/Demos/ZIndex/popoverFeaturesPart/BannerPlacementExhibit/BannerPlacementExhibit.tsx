import {FC} from 'react';
import {Snippet} from '@components/samples';
import {Exhibit} from '../../../Exhibit';
import {bannerMarkup} from './bannerMarkup';
import {BannerNotes} from './BannerNotes';
import {BannerOutcome} from './BannerOutcome';
import {bannerRules} from './bannerRules';
import {BannerWindow} from './BannerWindow';
import {LandingChoice} from './LandingChoice';
import {MotionChoices} from './MotionChoices';
import {useChosenBanner} from './useChosenBanner';
import '../../ZIndex.css';
import './BannerPlacementExhibit.css';

export const BannerPlacementExhibit: FC = () => {
  const chosen = useChosenBanner();

  return <Exhibit name="The banner, at the window’s edge">
    <figure className="banner-at-the-windows-edge field">
      <p className="paragraph">A banner is a short message that opens over the page and waits for its reader to close
        it. We write it after the button that raises it.</p>
      <p className="paragraph">Four settings follow. Until we choose, the banner opens in the middle of the window,
        and no setting adds a line to the code under it. Press a chosen edge, corner, side, direction or time again to
        undo it.</p>
      <LandingChoice/>
      <MotionChoices/>
      <BannerWindow/>
      <section className="side-by-side">
        <Snippet label="HTML" lines={bannerMarkup.of(chosen)} saysWritten/>
        <Snippet label="CSS" lines={bannerRules.of(chosen)}/>
      </section>
      <BannerOutcome/>
      <BannerNotes/>
    </figure>
    <p className="paragraph">
      <strong className="bold">The banner, at the window’s edge.</strong> Four settings, each empty to start with:
      where the banner lands, where it comes from, where a new banner goes, and when its room opens.
    </p>
  </Exhibit>;
};
