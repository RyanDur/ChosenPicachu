import {edgeBannerChange} from '../edgeBannerChange';
import {EdgeBanner, edgeBanners} from '../edgeBanners';

const saved = (banners: readonly EdgeBanner[]): readonly EdgeBanner[] =>
  edgeBanners.reduce(banners, edgeBannerChange.openedNext('down'));

const closed = (words: string) => (banners: readonly EdgeBanner[]): readonly EdgeBanner[] =>
  banners.filter(banner => banner.open && banner.news === words)
    .reduce((left, banner) => edgeBanners.reduce(left, edgeBannerChange.closed(banner)), banners);

const openNews = (banners: readonly EdgeBanner[]): readonly string[] =>
  banners.filter(banner => banner.open).map(banner => banner.news);

describe('the edge banners', () => {
  test('Save opens the news after the newest banner up, in turn, even when an older banner holds later news', () => {
    const banners = [saved, saved, saved, saved, closed('Saved.'), saved, closed('Copied.'), closed('Synced.')]
      .reduce((state, change) => change(state), edgeBanners.initial);

    expect(openNews(saved(banners))).toEqual(['Sent.', 'Saved.', 'Copied.']);
  });
});
