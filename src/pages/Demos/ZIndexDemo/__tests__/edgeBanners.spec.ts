import {edgeBannerChange} from '../edgeBannerChange';
import {edgeBanners, RaisedBanners} from '../edgeBanners';

const saved = (raised: RaisedBanners): RaisedBanners =>
  edgeBanners.reduce(raised, edgeBannerChange.openedNext({travel: 'down'}));

const closed = (words: string) => (raised: RaisedBanners): RaisedBanners =>
  raised.banners.filter(banner => banner.open && banner.news === words)
    .reduce((left, banner) => edgeBanners.reduce(left, edgeBannerChange.closed({banner})), raised);

const openNews = ({banners}: RaisedBanners): readonly string[] =>
  banners.filter(banner => banner.open).map(banner => banner.news);

describe('the edge banners', () => {
  test('Save opens the news after the newest banner up, in turn, even when an older banner holds later news', () => {
    const raised = [saved, saved, saved, saved, closed('Saved.'), saved, closed('Copied.'), closed('Synced.')]
      .reduce((state, change) => change(state), edgeBanners.initial);

    expect(openNews(saved(raised))).toEqual(['Sent.', 'Saved.', 'Copied.']);
  });

  test('should open the first news in a banner carried in', () => {
    const carried = edgeBanners.reduce(edgeBanners.initial, edgeBannerChange.carried());

    expect(openNews(carried)).toEqual(['Saved.']);
  });

  test('should take every banner down once the banners are emptied', () => {
    const emptied = edgeBanners.reduce(saved(saved(edgeBanners.initial)), edgeBannerChange.emptied());

    expect(emptied.banners).toEqual([]);
  });
});
