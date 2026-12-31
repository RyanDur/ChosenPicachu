import {appAddress} from '@__test_support/appAddress';
import {freshBrowser} from '@__test_support/freshBrowser';
import {requestLog} from '@__test_support/requestLog';
import {siteLinks} from '@__test_support/siteLinks';
import {TestApp} from '@__test_support/TestApp';
import {museumResponses, museumArt, standInMuseums} from '@components/museums/__test_support';
import {render, waitFor} from '@testing-library/react';
import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {Paths} from '@navigation';
import {readerTime} from '@page/pageTime/__test_support';
import {environment} from '@transport';
import {limits} from '@pages/Gallery/limits';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {artGalleryPage} from '../__test_support';
import {site} from '@pages/__test_support';
import {artPiece} from '@pages/Gallery/ArtPiece/__test_support';
import {search} from '@pages/Gallery/settings/Search/__test_support';
import {artGallery} from '@pages/Gallery/ArtGallery/__test_support';
import {galleryNav} from '@pages/Gallery/GalleryNav/__test_support';

const firstPiece = museumResponses.aic.allArt.data[0];
const secondPiece = museumResponses.aic.allArt.data[1];

const aicArtPieceResponse = museumResponses.aic.pieceAnswer(firstPiece);

const longerThanAnyTypingPauseMilliseconds = 2000;

type LoadingSigns = {whileAsked: number; onceHung: number; onceOtherMuseumAnswers: number};

const pageIn = (address: string): number =>
  Number(siteLinks.searchOf(address).get('gallery-page') ?? openingChoices.page);

const loadingSignsWhileOpening = async (address: string): Promise<LoadingSigns> => {
  const wallArrives = standInMuseums.aic.holdsAllArt(
    museumResponses.aic.allArt, {limit: limits.record, page: pageIn(address)}
  );
  const vamAnswers = standInMuseums.vam.holdsPictures();
  render(<TestApp at={address}/>);
  await artGalleryPage.museumsAppear();
  const whileAsked = artGallery.loadingSigns().length;

  wallArrives();
  await artGallery.framesAppear();
  const onceHung = artGallery.loadingSigns().length;

  vamAnswers();
  await artGalleryPage.museumAppears('The Victoria and Albert Museum');
  return {whileAsked, onceHung, onceOtherMuseumAnswers: artGallery.loadingSigns().length};
};

describe('The gallery.', () => {
  test('the wall hangs every work the museum gives for a full page', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 1});
    render(<TestApp at={Paths.artGallery}/>);

    expect(await artGallery.framesAppear()).toHaveLength(museumResponses.aic.allArt.data.length);
    expect(artGallery.loadingSign()).not.toBeInTheDocument();
    expect(artGalleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test('the wall is asked for at the address the page is handed', async () => {
    const aicDomain = 'https://another-museum.test/artworks';
    server.use(http.get(`${aicDomain}/search`, () => HttpResponse.json(museumResponses.aic.allArt)));

    render(<TestApp at={Paths.artGallery} environment={{aicDomain}}/>);

    expect(await artGallery.framesAppear()).toHaveLength(museumResponses.aic.allArt.data.length);
  });

  describe('when looking at an individual piece', () => {
    it('should allow a user to take a closer look at the art', async () => {
      standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      standInMuseums.aic.answersPiece(aicArtPieceResponse, firstPiece.id);

      await artGallery.openPiece(firstPiece.title);

      expect(await artPiece.artistAppears(firstPiece.artist_display)).toBeInTheDocument();
      expect(artPiece.easel()).toBeInTheDocument();
    });

    it('should update the header with the piece title', async () => {
      standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      standInMuseums.aic.answersPiece(aicArtPieceResponse, firstPiece.id);

      await artGallery.openPiece(firstPiece.title);

      expect(await artGalleryPage.headerShows(firstPiece.title)).toBeInTheDocument();
    });

    it('opening a second piece leaves nothing of the first on the easel', async () => {
      standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      standInMuseums.aic.answersPiece(aicArtPieceResponse, firstPiece.id);
      await artGallery.openPiece(firstPiece.title);
      await artGalleryPage.headerShows(firstPiece.title);
      const secondArrives = standInMuseums.aic.holdsPiece(museumResponses.aic.pieceAnswer(secondPiece), secondPiece.id);

      await site.followRail('Gallery');
      await artGallery.openPiece(secondPiece.title);

      expect(await artPiece.loadingAppears()).toBeInTheDocument();
      expect(artPiece.title()).toHaveTextContent('A piece');
      expect(artPiece.easelIfAny()).not.toBeInTheDocument();

      secondArrives();
      expect(await artGalleryPage.headerShows(secondPiece.title)).toBeInTheDocument();
    });
  });

  test("choosing Harvard hangs Harvard's works on the wall", async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt, limits.record);
    render(<TestApp at={Paths.artGallery}/>);

    await artGalleryPage.enter('Harvard Art Museums');

    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.harvard.allArt.records.length));
    expect(artGallery.loadingSign()).not.toBeInTheDocument();
    expect(artGalleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test('choosing the Victoria and Albert hangs its works on the wall', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: limits.record, page: 1});
    render(<TestApp at={Paths.artGallery}/>);

    await artGalleryPage.enter('The Victoria and Albert Museum');

    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.vam.allArt.records.length));
    expect(artGallery.loadingSign()).not.toBeInTheDocument();
    expect(artGalleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test("choosing Cleveland hangs Cleveland's works on the wall", async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.cleveland.answersAllArt(museumResponses.cleveland.allArt, {limit: limits.record, page: 1});
    render(<TestApp at={Paths.artGallery}/>);

    await artGalleryPage.enter('The Cleveland Museum of Art');

    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.cleveland.allArt.data.length));
    expect(artGalleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test('a museum whose pictures are refused has no tab', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.aic.refusesPictures();
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt, limits.record);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.harvard.allArt.records.length));
    expect(artGalleryPage.museum('Harvard Art Museums')).toBeInTheDocument();
    expect(artGalleryPage.museumIfAny('The Art Institute of Chicago')).not.toBeInTheDocument();
  });

  test('a gallery that crashes still offers the open museums in its settings', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    const Boom = () => {
      throw new Error('boom');
    };

    render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});

    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));
  });

  test('a gallery that crashes before it names a museum asks the reader to choose one in its settings', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(artGalleryPage.museumChosen()).toBe('Choose a museum');
  });

  test('the search already shown, sent from the settings of a piece page that crashes, goes to the gallery', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?gallery-tab=vam&gallery-search=lilies`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await artGalleryPage.sendSearchInSettings();

    await waitFor(() => expect(appAddress.path()).not.toHaveTextContent('O9138'));
  });

  test('a search made in the settings of a piece page that crashes goes to the gallery', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?gallery-tab=vam&gallery-page=3`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await artGalleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(Paths.artGallery));
    expect(appAddress.path()).not.toHaveTextContent('O9138');
  });

  test('a piece page that crashes on a link saved with the old name for the museum offers that museum in its settings', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?tab=vam&search=lilies`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(artGalleryPage.museumChosen()).toBe('The Victoria and Albert Museum');
  });

  test('an address saved with the old name for the museum opens that museum, and reads with the new name', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&page=1`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard&gallery-page=1$/));
    expect(await artGalleryPage.currentMuseums()).toEqual(['Harvard Art Museums']);
  });

  test('an address saved with the old names for the page, the size and the search reads with the new names', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&page=2&size=30&search=roses`}/>);

    await waitFor(() => expect(appAddress.search())
      .toHaveTextContent(/^\?gallery-tab=harvard&gallery-page=2&gallery-size=30&gallery-search=roses$/));
  });

  test('an address saved with the old names for the page and the size hangs the wall for that page and size', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt, {limit: 30, page: 2});
    render(<TestApp at={`${Paths.artGallery}?tab=aic&page=2&size=30`}/>);

    expect(await artGallery.framesAppear()).toHaveLength(museumResponses.aic.allArt.data.length);
  });

  test('an address saved with the old name for the search opens on that search', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&search=roses`}/>);

    await waitFor(() => expect(search.bar.query()).toHaveValue('roses'));
  });

  test('an address naming the museum under both names opens the one under the new name', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?tab=vam&gallery-tab=aic`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=aic$/));
    expect(await artGalleryPage.currentMuseums()).toEqual(['The Art Institute of Chicago']);
  });

  test('should open the first page for an address whose page number is past the largest exact page', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=9007199254740993`}/>);

    expect(await artGallery.framesAppear()).toHaveLength(museumResponses.aic.allArt.data.length);
  });

  test('a museum chosen from the museum tabs opens on its first page', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    standInMuseums.vam.holdsPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);

    await artGalleryPage.enter('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('the tab of the museum shown takes nobody anywhere, so Back leads to the page before', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={Paths.home} at={Paths.artGallery}/>);
    await artGallery.framesAppear();
    const onFirstPage = appAddress.shown();
    await galleryNav.go('next page');
    await appAddress.movedOnFrom(onFirstPage);
    await artGallery.framesAppear();
    await artGalleryPage.enter('The Art Institute of Chicago');

    await appAddress.back();

    await waitFor(() => expect(appAddress.shown()).toBe(onFirstPage));
  });

  test('a search made in the gallery settings opens on its first page', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    standInMuseums.vam.holdsPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);
    await artGalleryPage.opensSettings();

    await artGalleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('words typed in the gallery settings stay unsent when the page loses focus', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => false}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    const addressBeforeWords = appAddress.shown();

    await artGalleryPage.typeInSettingsAndLeave('wat');

    await artGalleryPage.sendPageInSettings(2);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe(addressBeforeWords));
  });

  test('a museum chosen in the gallery settings opens on its first page', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    standInMuseums.vam.holdsPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await artGalleryPage.chooseMuseum('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('a search emptied in the gallery settings and sent with Enter clears the search and its page', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=cat&gallery-page=4`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.clearSearchInSettings();

    await waitFor(() => expect(appAddress.search()).not.toHaveTextContent('search'));
    expect(appAddress.search()).not.toHaveTextContent('gallery-page=4');
  });

  test('the gallery settings show the first page once a search is sent there, after a page was sent from them', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.sendPageInSettings(4);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=4(&|$)/));

    await artGalleryPage.searchInSettings('cat');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=cat'));
    expect(artGalleryPage.pageInSettings()).toHaveValue(1);
  });

  test('the gallery settings show the first page once a museum is chosen there, after a page was sent from them', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.sendPageInSettings(4);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=4(&|$)/));

    await artGalleryPage.chooseMuseum('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(artGalleryPage.pageInSettings()).toHaveValue(1);
  });

  test('the page field in the gallery settings shows the last page and keeps the focus the reader moved there, when the size they left puts the page past the end', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=50`} pageHasFocus={() => true}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.sizeInSettingsThenTab(100);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=100'));
    await waitFor(() => expect(artGalleryPage.pageInSettings()).toHaveValue(10));
    expect(artGalleryPage.pageInSettings()).toHaveFocus();
  });

  test('a page size chosen in the gallery settings that puts the page past the end lands on the last page', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=50`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.sizeInSettings(100);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=100'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=10(&|$)/);
  });

  test('the gallery settings drop a page typed there on Back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const tab = freshBrowser().tab();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} page={tab} pageHasFocus={() => true}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.typePageInSettings('3');

    tab.goesThroughHistoryTo(`${Paths.artGallery}?gallery-tab=aic`);
    await waitFor(() => expect(artGalleryPage.settingsIfOpen()).not.toBeInTheDocument());
    await artGalleryPage.opensSettings();

    expect(artGalleryPage.pageInSettings()).toHaveValue(1);
  });

  test('the gallery settings show the address\'s museum as chosen while it is still asked', async () => {
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    standInMuseums.vam.holdsPictures();

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam`}/>);
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(artGalleryPage.museumChosen()).toBe('The Victoria and Albert Museum');
  });

  test('should refuse a page in the gallery settings past the highest a field can hold exactly, before the museum answers', async () => {
    standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('The Art Institute of Chicago'));

    await artGalleryPage.typePageInSettings('9007199254740993');

    expect(artGalleryPage.pageInSettings()).toBeInvalid();
  });

  test('a page past the last of the old size is taken in the gallery settings while the museum answers for the new size', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();
    standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt, {limit: 4, page: 1});
    await artGalleryPage.opensSettings();
    await artGalleryPage.sizeInSettings(4);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=4'));

    await artGalleryPage.typePageInSettings('200');

    expect(artGalleryPage.pageInSettings()).toBeValid();
  });

  test('a page past the last of the new size is refused in the gallery settings while the museum answers for that size', async () => {
    const threeThousandWorks = {
      ...museumResponses.aic.allArt,
      pagination: {...museumResponses.aic.allArt.pagination, total: 3000, limit: 30, total_pages: 100}
    };
    standInMuseums.aic.answersEveryPage(threeThousandWorks);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-size=30`}/>);
    await artGallery.framesAppear();
    standInMuseums.aic.holdsAllArt(threeThousandWorks, {limit: 60, page: 1});
    await artGalleryPage.opensSettings();
    await artGalleryPage.sizeInSettings(60);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=60'));

    await artGalleryPage.typePageInSettings('150');

    expect(artGalleryPage.pageInSettings()).toBeInvalid();
  });

  test('the Gallery settings button reads the museum the gallery shows', async () => {
    standInMuseums.vam.answersAllArt(museumResponses.vam.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam`}/>);
    await artGallery.framesAppear();

    expect(artGalleryPage.settingsButton()).toHaveTextContent('The Victoria and Albert Museum');
  });

  test('the Gallery settings button reads the searched word in quotes', async () => {
    standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: limits.record, page: 1, search: '100%'});
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-search=100%25`}/>);
    await artGallery.framesAppear();

    expect(artGalleryPage.settingsButton()).toHaveTextContent('“100%”');
  });

  test('the Gallery settings button is named with the museum and the word it shows', async () => {
    standInMuseums.vam.answersAllArt(museumResponses.vam.allArt, {limit: limits.record, page: 1, search: '100%'});
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-search=100%25`}/>);
    await artGallery.framesAppear();

    expect(artGalleryPage.settingsButton())
      .toHaveAccessibleName('Gallery settings: The Victoria and Albert Museum, 100%');
  });

  test('the gallery settings ask for no button to apply them', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();

    await artGalleryPage.opensSettings();

    expect(artGalleryPage.settings()).toBeInTheDocument();
    expect(artGalleryPage.buttonsInSettings()).toEqual([]);
  });

  test('a museum chosen in the gallery settings hangs its works, with the settings still open on the choice', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    standInMuseums.cleveland.answersAllArt(museumResponses.cleveland.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('The Cleveland Museum of Art'));

    await artGalleryPage.chooseMuseum('The Cleveland Museum of Art');

    expect(await artGallery.pieceAppears(museumResponses.cleveland.allArt.data[0].title)).toBeInTheDocument();
    expect(artGalleryPage.settings()).toBeInTheDocument();
    expect(artGalleryPage.museumInSettings()).toHaveFocus();
  });

  test('a search sent with Enter in the gallery settings leaves them open on the search', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));
    expect(artGalleryPage.settings()).toBeInTheDocument();
    expect(artGalleryPage.searchFieldInSettings()).toHaveFocus();
  });

  test('the gallery settings close on Back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const tab = freshBrowser().tab();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} page={tab}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    expect(artGalleryPage.settings()).toBeInTheDocument();

    tab.goesThroughHistoryTo(`${Paths.artGallery}?gallery-tab=aic`);

    await waitFor(() => expect(artGalleryPage.settingsIfOpen()).not.toBeInTheDocument());
  });

  test('the gallery settings open on the address\'s words after Back from a search made there', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const addressBeforeSearch = `${Paths.artGallery}?gallery-tab=aic`;
    const tab = freshBrowser().tab();
    render(<TestApp cameFrom={Paths.home} at={addressBeforeSearch} page={tab}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.searchInSettings('lilies');
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));

    tab.goesThroughHistoryTo(addressBeforeSearch);
    await appAddress.back();
    await waitFor(() => expect(artGalleryPage.settingsIfOpen()).not.toBeInTheDocument());
    await artGalleryPage.opensSettings();

    expect(appAddress.search()).not.toHaveTextContent('gallery-search');
    expect(artGalleryPage.searchFieldInSettings()).toHaveValue('');
  });

  test('a page typed in the gallery settings is sent once the reader leaves the field, with the settings still open', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.typePageInSettings('2');

    await artGalleryPage.leavesField();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    expect(artGalleryPage.settings()).toBeInTheDocument();
  });

  test('a page field entered and left as it was in the gallery settings sends nothing', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.moveIntoPageInSettings();

    await artGalleryPage.leavesField();

    expect(artGalleryPage.pageInSettings()).not.toHaveFocus();
    await appAddress.back();
    await waitFor(() => expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.home}$`)));
  });

  test('a page typed in the gallery settings waits while the reader stays in the field', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const {time, passes} = readerTime.stepped();
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}
      time={time}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.typePageInSettings('2');
    await passes(longerThanAnyTypingPauseMilliseconds);

    expect(appAddress.search()).not.toHaveTextContent('gallery-page');
    await appAddress.backWhileTyping();
    await waitFor(() => expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.home}$`)));
  });

  test('a page typed in the gallery settings is not sent digit by digit', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    const addressBeforePage = appAddress.shown();

    await artGalleryPage.typePageInSettings('12');

    await artGalleryPage.leavesField();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=12(&|$)/));
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe(addressBeforePage));
  });

  test('a page sent with Enter in the gallery settings keeps the focus in the page field', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.sendPageInSettings(2);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    expect(artGalleryPage.pageInSettings()).toHaveFocus();
  });

  test('the gallery settings open again on the size sent from them with Enter', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-size=30`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.sizeInSettings(10);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=10'));
    await artGalleryPage.closesSettings();
    expect(artGalleryPage.settingsIfOpen()).not.toBeInTheDocument();

    await artGalleryPage.opensSettings();

    expect(artGalleryPage.perPageInSettings()).toHaveValue(10);
  });

  test('the gallery settings open again on the page the pager moved to, after a page sent from them with Enter', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.sendPageInSettings(2);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    await artGalleryPage.closesSettings();
    await artGalleryPage.nextPage();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=3(&|$)/));

    await artGalleryPage.opensSettings();

    expect(artGalleryPage.pageInSettings()).toHaveValue(3);
  });

  test('the gallery settings offer the last page when the address\'s page is past it', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=99999&gallery-size=${museumResponses.aic.allArt.pagination.limit}`}/>);
    await artGallery.framesAppear();

    await artGalleryPage.opensSettings();

    expect(artGalleryPage.pageInSettings()).toHaveValue(museumResponses.aic.allArt.pagination.total_pages);
  });

  test('Enter on the last page the gallery settings offer goes there, when the address\'s page is past it', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=99999&gallery-size=${museumResponses.aic.allArt.pagination.limit}`}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.sendPageShownInSettings();

    await waitFor(() => expect(appAddress.search())
      .toHaveTextContent(new RegExp(`(^|[?&])gallery-page=${museumResponses.aic.allArt.pagination.total_pages}(&|$)`)));
  });

  test('a page past the last goes back to the page shown once the reader leaves the field in the gallery settings', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const onPageThree = `${Paths.artGallery}?gallery-tab=aic&gallery-page=3`;
    render(<TestApp cameFrom={Paths.home} at={onPageThree} pageHasFocus={() => true}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();
    await artGalleryPage.typePageInSettings('999999');

    await artGalleryPage.leavesField();

    expect(artGalleryPage.pageInSettings()).toHaveValue(3);
    await appAddress.back();
    await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    await appAddress.forward();
    await waitFor(() => expect(appAddress.shown()).toBe(onPageThree));
  });

  test('a page past the last goes back to the last page once the reader leaves the field in the gallery settings, when the museum answered while they were in it', async () => {
    const wallArrives = standInMuseums.aic.holdsAllArt(
      museumResponses.aic.allArt, {limit: museumResponses.aic.allArt.pagination.limit, page: 99999}
    );
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=99999&gallery-size=${museumResponses.aic.allArt.pagination.limit}`} pageHasFocus={() => true}/>);
    await artGalleryPage.opensSettings();
    await waitFor(() => expect(artGalleryPage.museumsOffered()).toContain('The Art Institute of Chicago'));
    await artGalleryPage.moveIntoPageInSettings();
    expect(artGalleryPage.pageInSettings()).toHaveValue(99999);
    wallArrives();
    await artGallery.framesAppear();

    await artGalleryPage.leavesField();

    expect(artGalleryPage.pageInSettings()).toHaveValue(museumResponses.aic.allArt.pagination.total_pages);
  });

  test('a page refused on Enter in the gallery settings stays in the field, with the gallery where it was', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const onPageThree = `${Paths.artGallery}?gallery-tab=aic&gallery-page=3`;
    render(<TestApp cameFrom={Paths.home} at={onPageThree}/>);
    await artGallery.framesAppear();
    await artGalleryPage.opensSettings();

    await artGalleryPage.sendPageInSettings(0);

    expect(artGalleryPage.pageInSettings()).toHaveValue(0);
    expect(artGalleryPage.pageInSettings()).toHaveFocus();
    await appAddress.back();
    await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    await appAddress.forward();
    await waitFor(() => expect(appAddress.shown()).toBe(onPageThree));
  });

  test('a museum whose pictures are refused is not offered in the gallery settings', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.aic.refusesPictures();
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt, limits.record);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.harvard.allArt.records.length));
    await artGalleryPage.opensSettings();
    expect(artGalleryPage.museumsOffered()).toContain('Harvard Art Museums');
    expect(artGalleryPage.museumsOffered()).not.toContain('The Art Institute of Chicago');
  });

  test('a museum whose search finds no works has no tab: Harvard', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.harvard.answersAllArt({...museumResponses.harvard.allArt, records: []});

    render(<TestApp at={Paths.artGallery}/>);
    await artGalleryPage.museumsAppear();

    expect(artGalleryPage.museum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(artGalleryPage.museumIfAny('Harvard Art Museums')).not.toBeInTheDocument();
  });

  test('a museum whose search finds no works has no tab: Cleveland', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.cleveland.answersAllArt({...museumResponses.cleveland.allArt, data: []});

    render(<TestApp at={Paths.artGallery}/>);
    await artGalleryPage.museumsAppear();

    expect(artGalleryPage.museum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(artGalleryPage.museumIfAny('The Cleveland Museum of Art')).not.toBeInTheDocument();
  });

  test('Harvard is asked whether it is open at the address its first wall is asked at when the wall is its opening size, so the browser can answer the second from the first', async () => {
    const asked = requestLog.asked(({href}) => href.startsWith(environment.harvardDomain) ? href : null);
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGalleryPage.museumAppears('Harvard Art Museums');
    const askedWhetherOpen = [...asked];

    await artGalleryPage.enter('Harvard Art Museums');

    expect(await artGallery.pieceAppears(museumArt.harvard.wall.pieces[0].title)).toBeInTheDocument();
    expect(new Set(askedWhetherOpen).size).toBe(1);
    expect(new Set(asked)).toEqual(new Set(askedWhetherOpen));
  });

  test('Cleveland is asked whether it is open at the address its first wall is asked at when the wall is its opening size, so the browser can answer the second from the first', async () => {
    const asked = requestLog.asked(({href}) => href.startsWith(environment.clevelandDomain) ? href : null);
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.cleveland.answersAllArt(museumResponses.cleveland.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGalleryPage.museumAppears('The Cleveland Museum of Art');
    const askedWhetherOpen = [...asked];

    await artGalleryPage.enter('The Cleveland Museum of Art');

    expect(await artGallery.pieceAppears(museumResponses.cleveland.allArt.data[0].title)).toBeInTheDocument();
    expect(new Set(askedWhetherOpen).size).toBe(1);
    expect(new Set(asked)).toEqual(new Set(askedWhetherOpen));
  });

  test('the gallery passes over a closed museum and opens at an open one', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.aic.refusesPictures();
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt, limits.record);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.harvard.allArt.records.length));
    expect(artGalleryPage.urlSearch()).toHaveTextContent('gallery-tab=harvard');
  });

  test('an address that names a closed museum leads to an open one', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.aic.refusesPictures();
    standInMuseums.harvard.answersAllArt(museumResponses.harvard.allArt, limits.record);

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

    await waitFor(() => expect(artGalleryPage.urlSearch()).toHaveTextContent('gallery-tab=harvard'));
    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.harvard.allArt.records.length));
  });

  test('an address that names no known museum leads to the first open one', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 1});

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=bogus`}/>);

    await waitFor(() => expect(artGalleryPage.urlSearch()).toHaveTextContent('gallery-tab=aic'));
    await waitFor(() => expect(artGallery.frames()).toHaveLength(museumResponses.aic.allArt.data.length));
  });

  test('the gallery opens at the first open museum, however quickly the museums answer', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    const aicAnswers = standInMuseums.aic.holdsPictures();

    render(<TestApp at={Paths.artGallery}/>);
    await artGalleryPage.museumAppears('The Victoria and Albert Museum');

    aicAnswers();

    expect(await artGalleryPage.currentMuseums()).toEqual(['The Art Institute of Chicago']);
    expect(artGalleryPage.urlSearch()).toHaveTextContent('gallery-tab=aic');
  });

  test('while the museums are asked there are no tabs, only the loading sign', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.aic.holdsPictures();
    standInMuseums.vam.holdsPictures();

    render(<TestApp at={Paths.artGallery}/>);

    expect(artGallery.loadingSigns()).toHaveLength(1);
    expect(artGalleryPage.museumsIfAny()).not.toBeInTheDocument();
  });

  test('opened on a museum while another museum is still asked, the wall is the one thing loading, and stays the only one', async () => {
    expect(await loadingSignsWhileOpening(`${Paths.artGallery}?gallery-tab=aic`))
      .toEqual({whileAsked: 1, onceHung: 0, onceOtherMuseumAnswers: 0});
  });

  test('opened on a link to a museum’s page 2 while another museum is still asked, the wall is the one thing loading, and stays the only one', async () => {
    expect(await loadingSignsWhileOpening(`${Paths.artGallery}?gallery-tab=aic&gallery-page=2`))
      .toEqual({whileAsked: 1, onceHung: 0, onceOtherMuseumAnswers: 0});
  });

  test('switching museums while another is still asked keeps one thing loading until the new wall is hung', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    const vamWallArrives = standInMuseums.vam.holdsAllArt(museumResponses.vam.allArt);
    standInMuseums.harvard.neverAnswers();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await artGallery.framesAppear();

    await artGalleryPage.enter('The Victoria and Albert Museum');

    expect(artGallery.loadingSigns()).toHaveLength(1);
    vamWallArrives();
    await waitFor(() => expect(artGallery.loadingSign()).not.toBeInTheDocument());
  });

  test('the tabs appear once the museums answer', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    const aicAnswers = standInMuseums.aic.holdsPictures();
    const vamAnswers = standInMuseums.vam.holdsPictures();
    render(<TestApp at={Paths.artGallery}/>);

    aicAnswers();
    vamAnswers();

    expect(await artGalleryPage.museumsAppear()).toBeInTheDocument();
  });

  test('when no museum is open the page says so', async () => {
    standInMuseums.aic.refusesPictures();
    standInMuseums.vam.refusesPictures();

    render(<TestApp at={Paths.artGallery}/>);

    expect(await artGalleryPage.noMuseumOpen()).toBeInTheDocument();
    expect(artGalleryPage.museumsIfAny()).not.toBeInTheDocument();
    expect(artGallery.loadingSign()).not.toBeInTheDocument();
  });

  test('the count stays while the next page loads', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    const nextPageArrives = standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    await artGalleryPage.nextPage();

    await artGallery.loadingSignAppears();
    expect(artGalleryPage.pagination()).toHaveTextContent(`Page 2 of ${museumResponses.aic.allArt.pagination.total_pages}`);

    nextPageArrives();

    await waitFor(() => expect(artGallery.loadingSign()).not.toBeInTheDocument());
  });

  test('while the next page is on its way the wall shows the loading sign and does not say the museum answered with nothing', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    const nextPageArrives = standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    await artGalleryPage.nextPage();

    await artGallery.loadingSignAppears();
    expect(artGalleryPage.emptyWallIfAny()).not.toBeInTheDocument();

    nextPageArrives();

    await waitFor(() => expect(artGallery.loadingSign()).not.toBeInTheDocument());
  });
});
