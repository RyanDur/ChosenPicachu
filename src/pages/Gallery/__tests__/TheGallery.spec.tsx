import {appAddress} from '@__test_support/address';
import {freshBrowser} from '@__test_support/freshBrowser';
import {heldClock} from '@__test_support/heldClock';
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

const longerThanAReaderPauses = 2000;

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

  test('a museum whose pictures are refused has no tab', async () => {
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

    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));
  });

  test('a gallery that crashes before it names a museum asks the reader to choose one in its settings', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={Paths.artGallery}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(galleryPage.museumChosen()).toBe('Choose a museum');
  });

  test('the search already shown, sent from the settings of a piece page that crashes, goes to the gallery', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    const Boom = () => {
      throw new Error('boom');
    };
    render(<TestApp at={`${Paths.artGallery}O9138?gallery-tab=vam&gallery-search=lilies`}><Boom/></TestApp>, {onCaughtError: () => undefined});
    await galleryPage.opensSettings();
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
    await galleryPage.opensSettings();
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
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(galleryPage.museumChosen()).toBe('The Victoria and Albert Museum');
  });

  test('an address saved with the old name for the museum opens that museum, and reads with the new name', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    render(<TestApp at={`${Paths.artGallery}?tab=harvard&page=1`}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?gallery-tab=harvard&gallery-page=1$/));
    expect(await galleryPage.currentMuseums()).toEqual(['Harvard Art Museums']);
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
    expect(await galleryPage.currentMuseums()).toEqual(['The Art Institute of Chicago']);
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

  test('the tab of the museum shown keeps the reader on their page', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=40`}/>);
    await galleryWall.framesAppear();

    await galleryPage.enter('The Art Institute of Chicago');

    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=40(&|$)/);
  });

  test('a search made in the gallery settings opens on its first page', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);
    await galleryPage.opensSettings();

    await galleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('words typed in the gallery settings stay unsent when the page loses focus', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => false}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    const beforeTheWords = appAddress.shown();

    await galleryPage.typeInSettingsAndLeave('wat');

    await galleryPage.sendPageInSettings(2);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe(beforeTheWords));
  });

  test('a museum chosen in the gallery settings opens on its first page', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-page=40`}/>);
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    await galleryPage.chooseMuseum('Harvard Art Museums');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-tab=harvard'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=1(&|$)/);
  });

  test('a search emptied in the gallery settings and sent with Enter clears the search and its page', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=cat&gallery-page=4`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    await galleryPage.clearSearchInSettings();

    await waitFor(() => expect(appAddress.search()).not.toHaveTextContent('search'));
    expect(appAddress.search()).not.toHaveTextContent('gallery-page=4');
  });

  test('the gallery settings show the first page once a search is sent there, after a page was sent from them', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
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
    await galleryPage.opensSettings();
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
    await galleryPage.opensSettings();

    await galleryPage.sizeInSettingsThenTab(100);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=100'));
    await waitFor(() => expect(galleryPage.pageInSettings()).toHaveValue(10));
    expect(galleryPage.pageInSettings()).toHaveFocus();
  });

  test('a page size chosen in the gallery settings that puts the page past the end lands on the last page', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=50`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    await galleryPage.sizeInSettings(100);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=100'));
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=10(&|$)/);
  });

  test('the gallery settings drop a page typed there on Back', async () => {
    setupAICEveryPage(aicArtResponse);
    const tab = freshBrowser().tab();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} page={tab} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.typePageInSettings('3');

    tab.goesThroughHistoryTo(`${Paths.artGallery}?gallery-tab=aic`);
    await waitFor(() => expect(galleryPage.settingsIfOpen()).not.toBeInTheDocument());
    await galleryPage.opensSettings();

    expect(galleryPage.pageInSettings()).toHaveValue(1);
  });

  test('the gallery settings show the address\'s museum as chosen while it is still asked', async () => {
    setupHarvardAllArtResponse(harvardArtResponse);
    heldVAMPictures();

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam`}/>);
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums'));

    expect(galleryPage.museumChosen()).toBe('The Victoria and Albert Museum');
  });

  test('should refuse a page in the gallery settings past the highest a field can hold exactly, before the museum answers', async () => {
    heldAICAllArtResponse(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('The Art Institute of Chicago'));

    await galleryPage.typePageInSettings('9007199254740993');

    expect(galleryPage.pageInSettings()).toBeInvalid();
  });

  test('a page past the last of the old size is taken in the gallery settings while the museum answers for the new size', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    heldAICAllArtResponse(aicArtResponse, {limit: 4, page: 1});
    await galleryPage.opensSettings();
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
    await galleryPage.opensSettings();
    await galleryPage.sizeInSettings(60);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=60'));

    await galleryPage.typePageInSettings('150');

    expect(galleryPage.pageInSettings()).toBeInvalid();
  });

  test('the Gallery settings button reads the museum the gallery shows', async () => {
    setupVAMAllArtResponse(vamArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam`}/>);
    await galleryWall.framesAppear();

    expect(galleryPage.settingsButton()).toHaveTextContent('The Victoria and Albert Museum');
  });

  test('the Gallery settings button reads the searched word in quotes', async () => {
    setupVAMAllArtResponse(vamArtResponse, {limit: limits.record, page: 1, search: '100%'});
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-search=100%25`}/>);
    await galleryWall.framesAppear();

    expect(galleryPage.settingsButton()).toHaveTextContent('“100%”');
  });

  test('the Gallery settings button is named with the museum and the word it shows', async () => {
    setupVAMAllArtResponse(vamArtResponse, {limit: limits.record, page: 1, search: '100%'});
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=vam&gallery-search=100%25`}/>);
    await galleryWall.framesAppear();

    expect(galleryPage.settingsButton())
      .toHaveAccessibleName('Gallery settings: The Victoria and Albert Museum, 100%');
  });

  test('the gallery settings ask for no button to apply them', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();

    await galleryPage.opensSettings();

    expect(galleryPage.settings()).toBeInTheDocument();
    expect(galleryPage.buttonsInSettings()).toEqual([]);
  });

  test('a museum chosen in the gallery settings hangs its works, with the settings still open on the choice', async () => {
    setupAICEveryPage(aicArtResponse);
    setupClevelandAllArtResponse(clevelandArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('The Cleveland Museum of Art'));

    await galleryPage.chooseMuseum('The Cleveland Museum of Art');

    expect(await galleryWall.pieceAppears(clevelandArtResponse.data[0].title)).toBeInTheDocument();
    expect(galleryPage.settings()).toBeInTheDocument();
    expect(galleryPage.museumInSettings()).toHaveFocus();
  });

  test('a search sent with Enter in the gallery settings leaves them open on the search', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    await galleryPage.searchInSettings('lilies');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));
    expect(galleryPage.settings()).toBeInTheDocument();
    expect(galleryPage.searchFieldInSettings()).toHaveFocus();
  });

  test('the gallery settings close on Back', async () => {
    setupAICEveryPage(aicArtResponse);
    const tab = freshBrowser().tab();
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} page={tab}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    expect(galleryPage.settings()).toBeInTheDocument();

    tab.goesThroughHistoryTo(`${Paths.artGallery}?gallery-tab=aic`);

    await waitFor(() => expect(galleryPage.settingsIfOpen()).not.toBeInTheDocument());
  });

  test('the gallery settings open on the address\'s words after Back from a search made there', async () => {
    setupAICEveryPage(aicArtResponse);
    const beforeTheSearch = `${Paths.artGallery}?gallery-tab=aic`;
    const tab = freshBrowser().tab();
    render(<TestApp cameFrom={Paths.home} at={beforeTheSearch} page={tab}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.searchInSettings('lilies');
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));

    tab.goesThroughHistoryTo(beforeTheSearch);
    await appAddress.back();
    await waitFor(() => expect(galleryPage.settingsIfOpen()).not.toBeInTheDocument());
    await galleryPage.opensSettings();

    expect(appAddress.search()).not.toHaveTextContent('gallery-search');
    expect(galleryPage.searchFieldInSettings()).toHaveValue('');
  });

  test('a page typed in the gallery settings is sent once the reader leaves the field, with the settings still open', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.typePageInSettings('2');

    await galleryPage.leavesTheField();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    expect(galleryPage.settings()).toBeInTheDocument();
  });

  test('a page typed in the gallery settings waits while the reader stays in the field', async () => {
    heldClock.hold();
    onTestFinished(() => void vi.useRealTimers());
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.typePageInSettings('2');

    await heldClock.moves(longerThanAReaderPauses);

    expect(appAddress.search()).not.toHaveTextContent('gallery-page');
  });

  test('a page typed in the gallery settings is not sent digit by digit', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    const beforeThePage = appAddress.shown();

    await galleryPage.typePageInSettings('12');

    await galleryPage.leavesTheField();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=12(&|$)/));
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe(beforeThePage));
  });

  test('a page sent with Enter in the gallery settings keeps the focus in the page field', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    await galleryPage.sendPageInSettings(2);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    expect(galleryPage.pageInSettings()).toHaveFocus();
  });

  test('the gallery settings open again on the size sent from them with Enter', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-size=30`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.sizeInSettings(10);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=10'));
    await galleryPage.closesSettings();
    expect(galleryPage.settingsIfOpen()).not.toBeInTheDocument();

    await galleryPage.opensSettings();

    expect(galleryPage.perPageInSettings()).toHaveValue(10);
  });

  test('the gallery settings open again on the page the pager moved to, after a page sent from them with Enter', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.sendPageInSettings(2);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=2(&|$)/));
    await galleryPage.closesSettings();
    await galleryPage.nextPage();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=3(&|$)/));

    await galleryPage.opensSettings();

    expect(galleryPage.pageInSettings()).toHaveValue(3);
  });

  test('the gallery settings offer the last page when the address\'s page is past it', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=99999`}/>);
    await galleryWall.framesAppear();

    await galleryPage.opensSettings();

    expect(galleryPage.pageInSettings()).toHaveValue(aicArtResponse.pagination.total_pages);
  });

  test('Enter on the last page the gallery settings offer goes there, when the address\'s page is past it', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=99999`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    await galleryPage.sendPageShownInSettings();

    await waitFor(() => expect(appAddress.search())
      .toHaveTextContent(new RegExp(`(^|[?&])gallery-page=${aicArtResponse.pagination.total_pages}(&|$)`)));
  });

  test('a page past the last goes back to the page shown once the reader leaves the field in the gallery settings', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`} pageHasFocus={() => true}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();
    await galleryPage.typePageInSettings('999999');

    await galleryPage.leavesTheField();

    expect(galleryPage.pageInSettings()).toHaveValue(3);
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=3(&|$)/);
  });

  test('a page past the last goes back to the last page once the reader leaves the field in the gallery settings, when the museum answered while they were in it', async () => {
    const wallArrives = heldAICAllArtResponse(aicArtResponse, {limit: limits.record, page: 99999});
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=99999`} pageHasFocus={() => true}/>);
    await galleryPage.opensSettings();
    await waitFor(() => expect(galleryPage.museumsOffered()).toContain('The Art Institute of Chicago'));
    await galleryPage.moveIntoPageInSettings();
    expect(galleryPage.pageInSettings()).toHaveValue(99999);
    wallArrives();
    await galleryWall.framesAppear();

    await galleryPage.leavesTheField();

    expect(galleryPage.pageInSettings()).toHaveValue(aicArtResponse.pagination.total_pages);
  });

  test('a page refused on Enter in the gallery settings stays in the field, with the gallery where it was', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
    await galleryWall.framesAppear();
    await galleryPage.opensSettings();

    await galleryPage.sendPageInSettings(0);

    expect(galleryPage.pageInSettings()).toHaveValue(0);
    expect(galleryPage.pageInSettings()).toHaveFocus();
    expect(appAddress.search()).toHaveTextContent(/(^|[?&])gallery-page=3(&|$)/);
  });

  test('a museum whose pictures are refused is not offered in the gallery settings', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    await galleryPage.opensSettings();
    expect(galleryPage.museumsOffered()).toContain('Harvard Art Museums');
    expect(galleryPage.museumsOffered()).not.toContain('The Art Institute of Chicago');
  });

  test('a museum whose search finds no works has no tab: Harvard', async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupHarvardAllArtResponse({...harvardArtResponse, records: []});

    render(<TestApp at={Paths.artGallery}/>);
    await galleryPage.museumsAppear();

    expect(galleryPage.museum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(galleryPage.museumIfAny('Harvard Art Museums')).not.toBeInTheDocument();
  });

  test('a museum whose search finds no works has no tab: Cleveland', async () => {
    setupAICAllArtResponse(aicArtResponse);
    setupClevelandAllArtResponse({...clevelandArtResponse, data: []});

    render(<TestApp at={Paths.artGallery}/>);
    await galleryPage.museumsAppear();

    expect(galleryPage.museum('The Art Institute of Chicago')).toBeInTheDocument();
    expect(galleryPage.museumIfAny('The Cleveland Museum of Art')).not.toBeInTheDocument();
  });

  test('the gallery passes over a closed museum and opens at an open one', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
    expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=harvard');
  });

  test('an address that names a closed museum leads to an open one', async () => {
    setupAICAllArtResponse(aicArtResponse);
    refuseAICPictures();
    setupHarvardAllArtResponse(harvardArtResponse);

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

    await waitFor(() => expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=harvard'));
    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
  });

  test('an address that names no known museum leads to the first open one', async () => {
    setupAICAllArtResponse(aicArtResponse);

    render(<TestApp at={`${Paths.artGallery}?gallery-tab=bogus`}/>);

    await waitFor(() => expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=aic'));
    await waitFor(() => expect(galleryWall.frames()).toHaveLength(limits.record));
  });

  test('the gallery opens at the first open museum, however quickly the museums answer', async () => {
    setupAICAllArtResponse(aicArtResponse);
    const aicAnswers = heldAICPictures();

    render(<TestApp at={Paths.artGallery}/>);
    await galleryPage.museumAppears('The Victoria and Albert Museum');

    aicAnswers();

    expect(await galleryPage.currentMuseums()).toEqual(['The Art Institute of Chicago']);
    expect(galleryPage.urlSearch()).toHaveTextContent('gallery-tab=aic');
  });

  test('while the museums are asked there are no tabs, only the loading sign', async () => {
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

  test('the tabs appear once the museums answer', async () => {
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
