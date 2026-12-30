import {FC, TransitionEvent} from 'react';
import {classes} from '@components';
import {useBannerNews} from '../useBannerNews';
import {useBannerDispatch} from '../useBannerDispatch';
import {Banner, bannerChange} from '../bannerChange';
import {has, maybe} from '@ryandur/sand';
import './Banners.css';

const raisedOverThePage = (banner: HTMLElement | null) => {
  maybe(banner).map(panel => panel.showPopover());
};

export const Banners: FC = () => {
  const {banners, placement: {enter, stack}} = useBannerNews();
  const dispatchBanner = useBannerDispatch();

  const left = ({id, leaving}: Banner) => (event: TransitionEvent<HTMLLIElement>) => {
    const slotClosed = event.target === event.currentTarget
      && ['grid-template-rows', 'grid-template-columns'].includes(event.propertyName);
    if (slotClosed && leaving) {
      dispatchBanner(bannerChange.lowered({id}));
    }
  };

  return has(banners) &&
    <section id="banners" role="alert" popover="manual" ref={raisedOverThePage}
      className={classes.of('banners unfilled top center', `from-${enter}`, `stack-${stack}`)}>
      <ul className="troubles">
        {banners.map(banner =>
          <li key={banner.id} onTransitionEnd={left(banner)}
            className={classes.of('trouble', banner.leaving && 'leaving')}>
            <p className="news-item">
              <span className="news field rounded-corners floating hairline-outline alarm-ink">
                {banner.message}
                <button type="button" className="dismiss borderless unfilled glyph-icon muted-ink reachable" aria-label={`dismiss ${banner.message}`}
                  onClick={() => dispatchBanner(bannerChange.dismissed({id: banner.id}))}>×</button>
              </span>
            </p>
          </li>)}
      </ul>
    </section>;
};
