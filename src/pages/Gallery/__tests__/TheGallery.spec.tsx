import {appAddress} from '@__test_support/address';
import {freshBrowser} from '@__test_support/freshBrowser';
import {siteLinks} from '@__test_support/siteLinks';
import {TestApp} from '@__test_support/TestApp';
import {
  aicArtResponse,
  anAICPieceResponse,
  clevelandArtResponse,
  harvardArtResponse,
  vamArtResponse
} from '@pages/Gallery/__test_support/fixtures';
import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {limits} from '@pages/Gallery/limits';
import {opening} from '@pages/Gallery/opening';
import {galleryPage} from '../__test_support/gallery';
import {site} from '@pages/__test_support';
import {piecePage} from '@pages/Gallery/ArtPiece/__test_support';
import {searchPage} from '@pages/Gallery/Search/__test_support';
import {
  heldAICAllArtResponse,
  heldAICArtPieceResponse,
  heldAICPictures,
  heldVAMAllArtResponse,
  heldVAMPictures,
  harvardNeverAnswers,
  refuseAICPictures,
  refuseVAMPictures,
  setupAICAllArtResponse,
  setupAICArtPieceResponse,
  setupAICEveryPage,
  setupClevelandAllArtResponse,
  setupHarvardAllArtResponse,
  setupVAMAllArtResponse,
  galleryWall
} from '@pages/Gallery/__test_support';

const firstPiece = aicArtResponse.data[0];
const secondPiece = aicArtResponse.data[1];

const aicArtPieceResponse = anAICPieceResponse(firstPiece);

type LoadingSigns = {whileAsked: number; onceHung: number; onceTheOtherMuseumAnswers: number};

const pageIn = (address: string): number =>
  Number(siteLinks.searchOf(address).get('gallery-page') ?? opening.page);

const loadingSignsWhileOpening = async (address: string): Promise<LoadingSigns> => {
  const wallArrives = heldAICAllArtResponse(aicArtResponse, {limit: limits.record, page: pageIn(address)});
  const vamAnswers = heldVAMPictures();
  render(<TestApp at={address}/>);
  await galleryPage.museumsAppear();
  const whileAsked = galleryWall.loadingSigns().length;

  wallArrives();
  await galleryWall.framesAppear();
  const onceHung = galleryWall.loadingSigns().length;

  vamAnswers();
  await galleryPage.museumAppears('The Victoria and Albert Museum');
  return {whileAsked, onceHung, onceTheOtherMuseumAnswers: galleryWall.loadingSigns().length};
};

describe('The gallery.', () => {
  test('the wall hangs a full page of works once the art has loaded', async () => {
    setupAICAllArtResponse(aicArtResponse);
    render(<TestApp at={Paths.artGallery}/>);

    expect(await galleryWall.framesAppear()).toHaveLength(limits.record);
    expect(galleryWall.loadingSign()).not.toBeInTheDocument();
    expect(galleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  describe('when looking at an individual piece', () => {
    it('should allow a user to take a closer look at the art', async () => {
      setupAICAllArtResponse(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      setupAICArtPieceResponse(aicArtPieceResponse, firstPiece.id);

      await galleryWall.openPiece(firstPiece.title);

      expect(await piecePage.artistAppears(firstPiece.artist_display)).toBeInTheDocument();
      expect(piecePage.easel()).toBeInTheDocument();
    });

    it('should update the header with the piece title', async () => {
      setupAICAllArtResponse(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      setupAICArtPieceResponse(aicArtPieceResponse, firstPiece.id);

      await galleryWall.openPiece(firstPiece.title);

      expect(await galleryPage.headerShows(firstPiece.title)).toBeInTheDocument();
    });

    it('opening a second piece leaves nothing of the first on the easel', async () => {
      setupAICAllArtResponse(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      setupAICArtPieceResponse(aicArtPieceResponse, firstPiece.id);
      await galleryWall.openPiece(firstPiece.title);
      await galleryPage.headerShows(firstPiece.title);
      const secondArrives = heldAICArtPieceResponse(anAICPieceResponse(secondPiece), secondPiece.id);

      await site.followRail('Gallery');
      await galleryWall.openPiece(secondPiece.title);

      expect(await piecePage.loadingAppears()).toBeInTheDocument();
      expect(piecePage.title()).toHaveTextContent('A piece');
      expect(piecePage.easelIfAny()).not.toBeInTheDocument();

      secondArrives();
      expect(await galleryPage.headerShows(secondPiece.title)).toBeInTheDocument();
    });
  });

  test("choosing Harvard hangs Harvard's works on the wall", async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupHarvardAllArtResponse(harvardArtResponse);
    render(<TestApp at={Paths.artGallery}/>);

    await galleryPage.enter('Harvard Art Museums');

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryWall.loadingSign()).not.toBeInTheDocument();
    expect(galleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test('choosing the Victoria and Albert hangs its works on the wall', async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupVAMAllArtResponse(vamArtResponse);
    render(<TestApp at={Paths.artGallery}/>);

    await galleryPage.enter('The Victoria and Albert Museum');

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryWall.loadingSign()).not.toBeInTheDocument();
    expect(galleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test("choosing Cleveland hangs Cleveland's works on the wall", async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupClevelandAllArtResponse(clevelandArtResponse);
    render(<TestApp at={Paths.artGallery}/>);

    await galleryPage.enter('The Cleveland Museum of Art');

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryPage.emptyWallIfAny()).not.toBeInTheDocument();
  });

  test('a museum whose pictures are refused has no door', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryPage.museum('Harvard Art Museums')).toBeInTheDocument();
    expect(galleryPage.museumIfAny('The Art Institute of Chicago')).not.toBeInTheDocument();
  });

  test('a gallery that crashes still offers the open museums in its settings', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };

    render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});

    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));
  });

  test('a gallery that crashes before it names a museum asks the reader to choose one in its settings', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(galleryPage.museumChosen()).toBe('Choose a museum');
  });

  test('the search already shown, sent from the settings of a piece page that crashes, goes to the gallery', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?gallery-tab=vam&gallery-search=lilies`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await galleryPage.sendSearchInSettings();

    await waitFor(() => expect(appAddress.path()).not.toHaveTextContent('O9138'));
  });

  test('a search made in the settings of a piece page that crashes goes to the gallery', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?gallery-tab=vam&gallery-page=3`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await galleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(Paths.artGallery));
    expect(appAddress.path()).not.toHaveTextContent('O9138');
  });

  test('a piece page that crashes on a link saved with the old name for the museum offers that museum in its settings', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?tab=vam&search=lilies`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(galleryPage.museumChosen()).toBe('The Victoria and Albert Museum');
  });

  test('an address saved with the old name for the museum opens that museum, and reads with the new name', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&page=1`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard&gallery-page=1$/));
    expect(await galleryPage.currentMuseum('Harvard Art Museums')).toBeVisible();
  });

  test('an address saved with the old names for the page, the size and the search reads with the new names', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&page=2&size=30&search=roses`}/>);

    await waitFor(() => expect(appAddress.search())
      .toHaveTextContent(/^\?gallery-tab=harvard&gallery-page=2&gallery-size=30&gallery-search=roses$/));
  });

  test('an address saved with the old names for the page and the size hangs the wall for that page and size', async () => {
    setupAICAllArtResponse(aicArtResponse, {limit: 30, page: 2});
    render(<TestApp at={`${Paths.artGallery}?tab=aic&page=2&size=30`}/>);

    expect(await galleryWall.framesAppear()).toHaveLength(aicArtResponse.data.length);
  });

  test('an address saved with the old name for the search opens on that search', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&search=roses`}/>);

    await waitFor(() => expect(searchPage.bar.query()).toHaveValue('roses'));
  });

  test('an address naming the museum under both names opens the one under the new name', async () => {
    setupAICAllArtResponse(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?tab=vam&gallery-tab=aic`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=aic$/));
    expect(await galleryPage.currentMuseum('The Art Institute of Chicago')).toBeVisible();
  });

  test('should open the first page for an address whose page number is past the largest exact page', async () => {
    setupAICAllArtResponse(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=9007199254740993`}/>);

    expect(await galleryWall.framesAppear()).toHaveLength(aicArtResponse.data.length);
  });

  test('a museum chosen from the museum tabs opens on its first page', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);

    await galleryPage.enter('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('a search made in the gallery settings opens on its first page', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);

    await galleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('words typed in the gallery settings stay unsent when the page loses focus', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => false}/>);
    await galleryWall.framesAppear();

    await galleryPage.typeInSettingsAndLeave('wat');

    expect(appAddress.search()).not.toHaveTextContent('search');
  });

  test('a museum chosen in the gallery settings opens on its first page', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await galleryPage.chooseMuseum('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('a search emptied in the gallery settings and sent with Enter clears the search and its page', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=cat&gallery-page=4`}/>);
    await galleryWall.framesAppear();

    await galleryPage.clearSearchInSettings();

    await waitFor(() => expect(appAddress.search()).not.toHaveTextContent('search'));
    expect(appAddress.search()).not.toHaveTextContent('gallery-page=4');
  });

  test('the gallery settings show the first page once a search is sent there, after a page was sent from them', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    await galleryPage.sendPageInSettings(4);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=4(&|$)/));

    await galleryPage.searchInSettings('cat');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=cat'));
    expect(galleryPage.pageInSettings()).toHaveValue(1);
  });

  test('the gallery settings show the first page once a museum is chosen there, after a page was sent from them', async () => {
    setupAICEveryPage(aicArtResponse);
    setupHarvardAllArtResponse(harvardArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    await galleryPage.sendPageInSettings(4);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=4(&|$)/));

    await galleryPage.chooseMuseum('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(galleryPage.pageInSettings()).toHaveValue(1);
  });

  test('the page field in the gallery settings shows the last page and keeps the focus the reader moved there, when the size they left puts the page past the end', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=50`} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();

    await galleryPage.sizeInSettingsThenMoveToThePage(100);

    await waitFor(() => expect(galleryPage.pageInSettings()).toHaveValue(10));
    expect(galleryPage.pageInSettings()).toHaveFocus();
  });

  test('a page size chosen in the gallery settings that puts the page past the end lands on the last page', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=50`}/>);
    await galleryWall.framesAppear();

    await galleryPage.sizeInSettings(100);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=100'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=10(&|$)/);
  });

  test('the gallery settings drop a page typed there on Back, and the address never takes it', async () => {
    setupAICEveryPage(aicArtResponse);
    const tab = freshBrowser().tab();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} page={tab} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.typePageInSettings('3');

    tab.goesThroughHistoryTo(`${Paths.artGallery}?gallery-tab=aic`);

    await waitFor(() => expect(galleryPage.pageInSettings()).toHaveValue(1));
    expect(appAddress.search()).not.toHaveTextContent('gallery-page=3');
  });

  test('the gallery settings show the address\'s museum as chosen while it is still asked', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam`}/>);
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(galleryPage.museumChosen()).toBe('The Victoria and Albert Museum');
  });

  test('should refuse a page in the gallery settings past the highest a field can hold exactly, before the museum answers', async () => {
    heldAICAllArtResponse(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('The Art Institute of Chicago'));

    await galleryPage.typePageInSettings('9007199254740993');

    expect(galleryPage.pageInSettings()).toBeInvalid();
  });

  test('a page past the last of the old size is taken in the gallery settings while the museum answers for the new size', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    heldAICAllArtResponse(aicArtResponse, {limit: 4, page: 1});
    await galleryPage.sizeInSettings(4);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=4'));

    await galleryPage.typePageInSettings('200');

    expect(galleryPage.pageInSettings()).toBeValid();
  });

  test('a page past the last of the new size is refused in the gallery settings while the museum answers for that size', async () => {
    const threeThousandWorks = {
      ...aicArtResponse, pagination: {...aicArtResponse.pagination, total: 3000, limit: 30, total_pages: 100}
    };
    setupAICEveryPage(threeThousandWorks);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-size=30`}/>);
    await galleryWall.framesAppear();
    heldAICAllArtResponse(threeThousandWorks, {limit: 60, page: 1});
    await galleryPage.sizeInSettings(60);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=60'));

    await galleryPage.typePageInSettings('150');

    expect(galleryPage.pageInSettings()).toBeInvalid();
  });

  test('a museum whose pictures are refused is not offered in the gallery settings', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums');
    expect(galleryPage.museumsOffered()).not.toContain('The Art Institute of Chicago');
  });

  test('a museum whose search finds no works has no door: Harvard', async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupHarvardAllArtResponse({...harvardArtResponse, records: []});

    render(<TestApp at={Paths.artGallery}/>);
    await galleryPage.museumsAppear();

    expect(galleryPage.museum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(galleryPage.museumIfAny('Harvard Art Museums')).not.toBeInTheDocument();
  });

  test('a museum whose search finds no works has no door: Cleveland', async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupClevelandAllArtResponse({...clevelandArtResponse, data: []});

    render(<TestApp at={Paths.artGallery}/>);
    await galleryPage.museumsAppear();

    expect(galleryPage.museum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(galleryPage.museumIfAny('The Cleveland Museum of Art')).not.toBeInTheDocument();
  });

  test('the gallery opens at the first museum that answers', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=harvard');
  });

  test('a door to a closed museum leads to an open one', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

    await waitFor(() => expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=harvard'));
    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
  });

  test('a door that names no museum leads to the first open one', async () => {
    setupAICAllArtResponse(aicArtResponse);

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=bogus`}/>);

    await waitFor(() => expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=aic'));
    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
  });

  test('the first open museum is the door, however quickly the museums answer', async () => {
    setupAICAllArtResponse(aicArtResponse);
    const aicAnswers = heldAICPictures();

    render(<TestApp at={Paths.artGallery}/>);
    await galleryPage.museumAppears('The Victoria and Albert Museum');

    aicAnswers();

    expect(await galleryPage.currentMuseum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=aic');
  });

  test('while the museums are asked there are no doors, only the loading sign', async () => {
    setupAICAllArtResponse(aicArtResponse);
    heldAICPictures();
    heldVAMPictures();

    render(<TestApp at={Paths.artGallery}/>);

    expect(galleryWall.loadingSigns()).toHaveLength(1);
    expect(galleryPage.museumsIfAny()).not.toBeInTheDocument();
  });

  test('opened on a museum while another museum is still asked, the wall is the one thing loading, and stays the only one', async () => {
    expect(await loadingSignsWhileOpening(`${Paths.artGallery}?gallery-tab=aic`))
      .toEqual({whileAsked: 1, onceHung: 0, onceTheOtherMuseumAnswers: 0});
  });

  test('opened on a link to a museum’s page 2 while another museum is still asked, the wall is the one thing loading, and stays the only one', async () => {
    expect(await loadingSignsWhileOpening(`${Paths.artGallery}?gallery-tab=aic&gallery-page=2`))
      .toEqual({whileAsked: 1, onceHung: 0, onceTheOtherMuseumAnswers: 0});
  });

  test('switching museums while another is still asked keeps one thing loading until the new wall is hung', async () => {
    setupAICAllArtResponse(aicArtResponse);
    const vamWallArrives = heldVAMAllArtResponse(vamArtResponse);
    harvardNeverAnswers();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();

    await galleryPage.enter('The Victoria and Albert Museum');

    expect(galleryWall.loadingSigns()).toHaveLength(1);
    vamWallArrives();
    await waitFor(() => expect(galleryWall.loadingSign()).not.toBeInTheDocument());
  });

  test('the doors appear once the museums answer', async () => {
    setupAICAllArtResponse(aicArtResponse);
    const aicAnswers = heldAICPictures();
    const vamAnswers = heldVAMPictures();
    render(<TestApp at={Paths.artGallery}/>);

    aicAnswers();
    vamAnswers();

    expect(await galleryPage.museumsAppear()).toBeInTheDocument();
  });

  test('when no museum is open the page says so', async () => {
    refuseAICPictures();
    refuseVAMPictures();

    render(<TestApp at={Paths.artGallery}/>);

    expect(await galleryPage.noMuseumOpen()).toBeInTheDocument();
    expect(galleryPage.museumsIfAny()).not.toBeInTheDocument();
    expect(galleryWall.loadingSign()).not.toBeInTheDocument();
  });

  test('the count stays while the next page loads', async () => {
    setupAICAllArtResponse(aicArtResponse);
    const nextPageArrives = heldAICAllArtResponse(aicArtResponse, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await galleryWall.framesAppear();

    await galleryPage.nextPage();

    await galleryWall.loadingSignAppears();
    expect(galleryPage.pagination()).toHaveTextContent(`Page 2 of ${aicArtResponse.pagination.total_pages}`);

    nextPageArrives();

    await waitFor(() => expect(galleryWall.loadingSign()).not.toBeInTheDocument());
  });

  test('while the next page is on its way the wall shows the loading sign and does not say the museum answered with nothing', async () => {
    setupAICAllArtResponse(aicArtResponse);
    const nextPageArrives = heldAICAllArtResponse(aicArtResponse, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await galleryWall.framesAppear();

    await galleryPage.nextPage();

    await galleryWall.loadingSignAppears();
    expect(galleryPage.emptyWallIfAny()).not.toBeInTheDocument();

    nextPageArrives();

    await waitFor(() => expect(galleryWall.loadingSign()).not.toBeInTheDocument());
  });
});
