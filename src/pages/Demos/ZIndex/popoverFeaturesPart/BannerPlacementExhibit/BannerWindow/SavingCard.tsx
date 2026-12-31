import {FC, MouseEvent, ReactElement, useId} from 'react';
import {flushSync} from 'react-dom';
import {has, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {popovers} from '@page/popoverClosing';
import {DemoButton} from '@pages/Demos/DemoButton';
import {bannerClasses} from '../bannerClasses';
import {Travel} from '../travels';
import {useChosenBanner} from '../useChosenBanner';
import {EdgeBanner, edgeBannerChange, edgeBanners, useRaisedBanners} from './raisedBanners';
import {SingleBanner} from './SingleBanner';

const singleBannerOpen = ({currentTarget}: MouseEvent<HTMLButtonElement>, banners: readonly EdgeBanner[]): boolean =>
  not(has(banners)) && maybe(currentTarget.popoverTargetElement).either(popovers.isOpen, () => false);

const raisedOver = (banners: readonly EdgeBanner[], goes?: Travel) => ({
  whenListed: (list: (travel: Travel) => ReactElement, alone: () => ReactElement): ReactElement =>
    maybe(goes).and(maybe(banners[0])).map(([travel]) => travel).either(list, alone)
});

export const SavingCard: FC = () => {
  const chosen = useChosenBanner();
  const {goes} = chosen;
  const {raised, dispatch} = useRaisedBanners();
  const {banners} = raised;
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

  return <section className="words-and-button wrapping-row plan-blue hairline-outline rounded-corners">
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
  </section>;
};
