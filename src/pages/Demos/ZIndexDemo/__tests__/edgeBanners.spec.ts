import {edgeBannerChange} from '../edgeBannerChange';
import {ArrivedBanners, edgeBanners} from '../edgeBanners';

const saved = (arrived: ArrivedBanners): ArrivedBanners => edgeBanners.reduce(arrived, edgeBannerChange.openedNext({travel: 'down'}));

const closed = (words: string) => (arrived: ArrivedBanners): ArrivedBanners =>
  arrived.banners.filter(banner => banner.open && banner.news === words)
    .reduce((left, banner) => edgeBanners.reduce(left, edgeBannerChange.closed({banner})), arrived);

const openNews = ({banners}: ArrivedBanners): readonly string[] =>
  banners.filter(banner => banner.open).map(banner => banner.news);

describe('the edge banners', () => {
  test('Save opens the news after the newest banner up, in turn, even when an older banner holds later news', () => {
    const banners = [saved, saved, saved, saved, closed('Saved.'), saved, closed('Copied.'), closed('Synced.')]
      .reduce((state, change) => change(state), edgeBanners.initial);

    expect(openNews(saved(banners))).toEqual(['Sent.', 'Saved.', 'Copied.']);
  });

  test('should open the first news in a banner carried in', () => {
    const carried = edgeBanners.reduce(edgeBanners.initial, edgeBannerChange.carried());

    expect(openNews(carried)).toEqual(['Saved.']);
  });

  test('should take every banner down once the banners are emptied', () => {
    const emptied = edgeBanners.reduce(saved(saved(edgeBanners.initial)), edgeBannerChange.emptied());

    expect(emptied.banners).toEqual([]);
  });

  test('a banner that arrives after the banners are emptied is never numbered as one that came before', () => {
    const emptied = edgeBanners.reduce(saved(saved(edgeBanners.initial)), edgeBannerChange.emptied());

    expect(saved(emptied).banners.map(banner => banner.arrival)).toEqual([2]);
  });
});
