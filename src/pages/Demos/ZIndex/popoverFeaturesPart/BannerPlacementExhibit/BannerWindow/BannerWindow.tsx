import {FC, MouseEvent, ReactElement, useId, useReducer} from 'react';
import {flushSync} from 'react-dom';
import {has, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {popovers} from '@page/popoverClosing';
import {DemoButton} from '@pages/Demos/DemoButton';
import {bannerClasses} from '../bannerClasses';
import {EdgeBanner, edgeBanners, Travel} from '../edgeBanners';
import {edgeBannerChange} from '../edgeBannerChange';
import {SingleBanner} from './SingleBanner';
import {useChosenBanner} from '../useChosenBanner';
import '@pages/Demos/LittleWindow.css';
import '../../../LittlePage.css';
import '@pages/Demos/LittleButton.css';

const singleBannerOpen = ({currentTarget}: MouseEvent<HTMLButtonElement>, banners: readonly EdgeBanner[]): boolean =>
  not(has(banners)) && maybe(currentTarget.popoverTargetElement).either(popovers.isOpen, () => false);

const raisedOver = (banners: readonly EdgeBanner[], goes?: Travel) => ({
  whenListed: (list: (travel: Travel) => ReactElement, alone: () => ReactElement): ReactElement =>
    maybe(goes).and(maybe(banners[0])).map(([travel]) => travel).either(list, alone)
});

export const BannerWindow: FC = () => {
  const chosen = useChosenBanner();
  const {goes} = chosen;
  const [raised, dispatch] = useReducer(edgeBanners.reduce, edgeBanners.initial);
  const {banners} = raised;
  if (not(has(goes)) && has(banners)) dispatch(edgeBannerChange.emptied());
  const bannerId = useId();
  const takesFocus = (control: HTMLButtonElement | null): void => {
    maybe(control).map(drawn => {
      drawn.focus({preventScroll: true});
      dispatch(edgeBannerChange.focusGiven());
    });
  };
  const closes = (banner: EdgeBanner): void => {
    // for a key pressed after a mouse press, Firefox draws the focus ring only if the focus moves within the press or
    // the code asks for it
    flushSync(() => dispatch(edgeBannerChange.focusHandedOn({from: banner})));
    dispatch(edgeBannerChange.closed({banner}));
  };

  return <section className="little-window outlined-card">
    <p className="little-bar captioned-bar">The window · press Save and ×</p>
    <section className="little-view">
      <section className="little-page tab-stops focus-ringed" aria-label="The banner’s little page" tabIndex={0}>
        <p className="little-box muted-dashed-outline rounded-corners caption">text on the page</p>
        <section className="words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
          <DemoButton type="button" popoverTarget={bannerId} popoverTargetAction="show"
            ref={edgeBanners.saveIsNext(raised) ? takesFocus : undefined}
            onClick={event => maybe(goes).map(travel => {
              if (singleBannerOpen(event, banners)) dispatch(edgeBannerChange.carried());
              dispatch(edgeBannerChange.openedNext({travel}));
            })}
            className="little-button button badged-pressable attentive">Save</DemoButton>
          <p className="paragraph">Card one</p>
          {raisedOver(banners, goes).whenListed(
            travel => <ul id={bannerId} popover="manual"
              className={classes.of(bannerClasses.list(chosen, travel), 'unfilled')}>
              {banners.map(banner => <li key={banner.arrival} inert={not(banner.open)}
                className={classes.of(bannerClasses.item(chosen.from), not(banner.open) && 'closed')}>
                <p className={bannerClasses.fold(chosen.room)}>
                  <span className="wrapping-row mint-raised caption">
                    <span>{banner.news}</span>
                    <DemoButton type="button" aria-label={`dismiss ${banner.news}`} className="little-button button badged-pressable attentive"
                      ref={edgeBanners.dismissalIsNext(raised, banner) ? takesFocus : undefined}
                      onClick={() => closes(banner)}>×</DemoButton>
                  </span>
                </p>
              </li>)}
            </ul>,
            () => <SingleBanner id={bannerId}/>)}
        </section>
        <section className="words-and-button wrapping-row plan-rose hairline-outline rounded-corners">
          <p className="paragraph">Card two</p>
          <DemoButton type="button" className="little-button button badged-pressable attentive">Open</DemoButton>
        </section>
      </section>
    </section>
  </section>;
};
