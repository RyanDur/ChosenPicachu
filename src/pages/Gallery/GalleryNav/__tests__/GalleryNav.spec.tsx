import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {museumResponses, standInMuseums} from '@components/museums/__test_support';
import {Paths} from '@navigation';
import {artGallery} from '@pages/Gallery/ArtGallery/__test_support';
import {limits} from '@pages/Gallery/limits';
import {allRequests} from '@__test_support/allRequests';
import {appAddress} from '@__test_support/appAddress';
import {galleryNav} from '../__test_support';

const {total_pages: lastPage, limit} = museumResponses.aic.allArt.pagination;

describe('Gallery Navigation', () => {
  test('no page is asked for until someone asks', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    expect(appAddress.shown()).not.toContain('page');
  });

  test('the next page is a page on', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    await galleryNav.go('next page');

    expect(appAddress.shown()).toContain('gallery-page=2');
  });

  test('there is no way back from the first page', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    expect(galleryNav.wayIfAny('previous page')).not.toBeInTheDocument();
    expect(galleryNav.wayIfAny('first page')).not.toBeInTheDocument();
  });

  test('the last page offers only the way back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    await galleryNav.go('last page');

    expect(appAddress.shown()).toContain(`gallery-page=${lastPage}`);
    expect(galleryNav.wayIfAny('last page')).not.toBeInTheDocument();
    expect(galleryNav.wayIfAny('next page')).not.toBeInTheDocument();
    expect(galleryNav.way('first page')).toBeInTheDocument();
    expect(galleryNav.way('previous page')).toBeInTheDocument();
  });

  test('the previous page is a page back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=${lastPage}`}/>);
    await artGallery.framesAppear();

    await galleryNav.go('previous page');

    expect(appAddress.shown()).toContain(`gallery-page=${lastPage - 1}`);
  });

  test('the previous page is the last page when the address\'s page is past it', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=99999`}/>);
    await artGallery.framesAppear();

    await galleryNav.go('previous page');

    expect(appAddress.search()).toHaveTextContent(new RegExp(`[?&]gallery-page=${lastPage}(&|$)`));
  });

  test('the first page is one jump back from anywhere', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=${lastPage}`}/>);
    await artGallery.framesAppear();

    await galleryNav.go('first page');

    expect(appAddress.shown()).toContain('gallery-page=1');
  });

  test('a page change keeps the search that was made', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-search=q`}/>);
    await artGallery.framesAppear();

    await galleryNav.go('next page');

    expect(appAddress.shown()).toContain('gallery-search=q');
    expect(appAddress.shown()).toContain('gallery-page=2');
  });

  test('the pagination says which page it is, of how many', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=2&gallery-size=${limit}`}/>);
    await artGallery.framesAppear();

    expect(galleryNav.pagination()).toHaveTextContent(`Page 2 of ${lastPage}`);
  });

  test('the pagination writes a long count the way the reader writes numbers', async () => {
    standInMuseums.aic.answersEveryPage({
      ...museumResponses.aic.allArt,
      pagination: {...museumResponses.aic.allArt.pagination, total_pages: 12412}
    });
    render(<TestApp at={`${Paths.artGallery}?gallery-page=1234`}/>);
    await artGallery.framesAppear();

    expect(galleryNav.pagination()).toHaveTextContent(`Page ${(1234).toLocaleString()} of ${(12412).toLocaleString()}`);
  });

  test('the ways and the count read as separate words, even with the styles off', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=2&gallery-size=${limit}`}/>);
    await artGallery.framesAppear();

    expect(galleryNav.pagination()).toHaveTextContent(
      new RegExp(`^first page previous page Page 2 of ${lastPage} next page last page$`));
  });

  test('before any page has arrived, no count is said', async () => {
    const wallsAsked = artGallery.wallsAsked();
    standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(wallsAsked).not.toHaveLength(0));

    expect(galleryNav.pagination()).not.toHaveTextContent('of');
  });

  test('a museum with nothing to show says no count', async () => {
    standInMuseums.aic.answersEveryPage({
      ...museumResponses.aic.allArt,
      data: [],
      pagination: {...museumResponses.aic.allArt.pagination, total: 0, total_pages: 0}
    });
    render(<TestApp at={Paths.artGallery}/>);

    await artGallery.standIn('the museum answered with nothing');

    expect(galleryNav.pagination()).toHaveTextContent(/^$/);
  });

  test('a museum that refuses leaves no count from the museum before it', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=1&gallery-size=${limit}`}/>);
    await artGallery.framesAppear();
    allRequests.failToConnect();

    await galleryNav.go('next page');

    await artGallery.standIn('the museum refused to answer');
    expect(galleryNav.pagination()).not.toHaveTextContent(`of ${lastPage}`);
  });

  test('until the museum says where the end is, there is no way forward', async () => {
    const wallsAsked = artGallery.wallsAsked();
    const artArrives = standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);

    await waitFor(() => expect(wallsAsked).not.toHaveLength(0));
    expect(galleryNav.wayIfAny('next page')).not.toBeInTheDocument();
    expect(galleryNav.wayIfAny('last page')).not.toBeInTheDocument();

    artArrives();

    expect(await galleryNav.wayAppears('next page')).toBeInTheDocument();
    expect(galleryNav.way('last page')).toBeInTheDocument();
  });

  test('while the next page is on its way, the way forward and the count stay', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();

    await galleryNav.go('next page');

    expect(galleryNav.way('next page')).toBeInTheDocument();
    expect(galleryNav.way('last page')).toBeInTheDocument();
    expect(galleryNav.pagination()).toHaveTextContent(`Page 2 of ${lastPage}`);
  });

  test('the way forward stays once the next page lands', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    const nextPageArrives = standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();
    await galleryNav.go('next page');

    nextPageArrives();

    await artGallery.framesAppear();
    expect(galleryNav.way('next page')).toBeInTheDocument();
  });
});
