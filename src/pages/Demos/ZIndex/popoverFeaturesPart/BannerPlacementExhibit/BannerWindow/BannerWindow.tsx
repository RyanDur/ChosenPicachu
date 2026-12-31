import {FC} from 'react';
import {DemoButton} from '@pages/Demos/DemoButton';
import {RaisedBannersProvider} from './raisedBanners';
import {SavingCard} from './SavingCard';
import '@pages/Demos/LittleWindow.css';
import '../../../LittlePage.css';
import '@pages/Demos/LittleButton.css';

export const BannerWindow: FC = () =>
  <section className="little-window outlined-card">
    <p className="little-bar captioned-bar">The window · press Save and ×</p>
    <section className="little-view">
      <section className="little-page tab-stops focus-ringed" aria-label="The banner’s little page" tabIndex={0}>
        <p className="little-box muted-dashed-outline rounded-corners caption">text on the page</p>
        <RaisedBannersProvider><SavingCard/></RaisedBannersProvider>
        <section className="words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
          <p className="paragraph">Card two</p>
          <DemoButton type="button" className="little-button button badged-pressable attentive">Open</DemoButton>
        </section>
      </section>
    </section>
  </section>;
