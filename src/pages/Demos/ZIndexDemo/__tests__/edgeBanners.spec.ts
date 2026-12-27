import {edgeBannerChange} from '../edgeBannerChange';
import {edgeBanners, RaisedBanners} from '../edgeBanners';

const saved = (raised: RaisedBanners): RaisedBanners =>
  edgeBanners.reduce(raised, edgeBannerChange.openedNext({travel: 'down'}));

const closed = (words: string) => (raised: RaisedBanners): RaisedBanners =>
  raised.banners.filter(banner => banner.open && banner.news === words)
    .reduce((left, banner) => edgeBanners.reduce(left, edgeBannerChange.closed({banner})), raised);

const handedOnFrom = (words: string) => (raised: RaisedBanners): RaisedBanners =>
  raised.banners.filter(banner => banner.news === words)
    .reduce((left, from) => edgeBanners.reduce(left, edgeBannerChange.focusHandedOn({from})), raised);

const threeRaised = [saved, saved, saved].reduce((state, change) => change(state), edgeBanners.initial);

const newsWhoseDismissalIsNext = (raised: RaisedBanners): readonly string[] =>
  raised.banners.filter(banner => edgeBanners.dismissalIsNext(raised, banner)).map(banner => banner.news);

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

  test('should hand the focus to the banner after the one it leaves', () => {
    expect(newsWhoseDismissalIsNext(handedOnFrom('Copied.')(threeRaised))).toEqual(['Sent.']);
  });

  test('should hand the focus on from a banner read before the list was rebuilt', () => {
    const [handedOn] = threeRaised.banners
      .filter(banner => banner.news === 'Copied.')
      .map(banner => edgeBanners.reduce(threeRaised, edgeBannerChange.focusHandedOn({from: {...banner}})));

    expect(newsWhoseDismissalIsNext(handedOn)).toEqual(['Sent.']);
  });

  test('should hand the focus to the banner before the last one, when it leaves the last', () => {
    expect(newsWhoseDismissalIsNext(handedOnFrom('Sent.')(threeRaised))).toEqual(['Copied.']);
  });

  test('should pass over a closed banner when it hands the focus on', () => {
    expect(newsWhoseDismissalIsNext(handedOnFrom('Saved.')(closed('Copied.')(threeRaised)))).toEqual(['Sent.']);
  });

  test('should hand the focus to Save when no other banner is open', () => {
    expect(edgeBanners.saveIsNext(handedOnFrom('Saved.')(saved(edgeBanners.initial)))).toBe(true);
  });

  test('should leave Save alone while another banner is open', () => {
    expect(edgeBanners.saveIsNext(handedOnFrom('Saved.')(threeRaised))).toBe(false);
  });

  test('should name no banner once the focus is given', () => {
    const given = edgeBanners.reduce(handedOnFrom('Copied.')(threeRaised), edgeBannerChange.focusGiven());

    expect(newsWhoseDismissalIsNext(given)).toEqual([]);
  });

  test('should not name Save once the focus is given', () => {
    const given = edgeBanners.reduce(handedOnFrom('Saved.')(saved(edgeBanners.initial)), edgeBannerChange.focusGiven());

    expect(edgeBanners.saveIsNext(given)).toBe(false);
  });
});
