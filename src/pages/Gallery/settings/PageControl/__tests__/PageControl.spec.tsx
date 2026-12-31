import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {museumResponses, standInMuseums} from '@components/museums/__test_support';
import {Paths} from '@navigation';
import {artGalleryPage} from '@pages/Gallery/__test_support';
import {artGallery} from '@pages/Gallery/ArtGallery/__test_support';
import {limits} from '@pages/Gallery/limits';
import {pageControl} from '@pages/Gallery/settings/PageControl/__test_support';
import {search} from '@pages/Gallery/settings/Search/__test_support';

describe('The page controls', () => {
  describe('going to a specific page', () => {
    test('after going to a page, the page field holds that page', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      await artGallery.framesAppear();

      await pageControl.typePage('3');
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=3'));
      expect(pageControl.pageField()).toHaveValue(3);
    });

    test('changing only the page size keeps the page the nav walked to', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      await artGallery.framesAppear();
      await artGalleryPage.nextPage();
      await pageControl.pageFieldHolds(2);
      await artGalleryPage.nextPage();
      await pageControl.pageFieldHolds(3);

      await pageControl.typeSize('45');
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=45'));
      expect(appAddress.search()).toHaveTextContent('gallery-page=3');
    });

    it('the page field will not go before the first', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      await artGallery.framesAppear();

      await pageControl.typePage('0');

      expect(pageControl.pageField()).toBeInvalid();
    });

    test('should refuse a page past the highest a field can hold exactly', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      await artGallery.framesAppear();

      await pageControl.typePage('9007199254740993');

      expect(pageControl.pageField()).toBeInvalid();
    });

    test('a page typed and then rubbed out leaves the page where the URL has it', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={`${Paths.artGallery}?gallery-page=4`}/>);
      await artGallery.framesAppear();

      await pageControl.typePage('7');
      await pageControl.rubOutPage();
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=4'));
      expect(appAddress.search()).not.toHaveTextContent('gallery-page=7');
    });
  });

  test('a page rubbed out and sent a second time shows the address\'s page again', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=4`}/>);
    await artGallery.framesAppear();
    await pageControl.rubOutPage();
    await pageControl.go();
    await waitFor(() => expect(pageControl.pageField()).toHaveValue(4));
    await pageControl.rubOutPage();

    await pageControl.go();

    await waitFor(() => expect(pageControl.pageField()).toHaveValue(4));
  });

  test('a size rubbed out and sent shows the address\'s size again', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-size=16`}/>);
    await artGallery.framesAppear();
    await pageControl.rubOutSize();

    await pageControl.go();

    await waitFor(() => expect(pageControl.sizeField()).toHaveValue(16));
  });

  test('a page sent with Enter keeps the focus in the page field', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=3`}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('5');
    await pageControl.sendWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=5'));
    expect(pageControl.pageField()).toHaveFocus();
  });

  test('a page typed and never sent stays in the page field on Back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={`${Paths.artGallery}?gallery-page=2`} at={`${Paths.artGallery}?gallery-page=3`}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('9');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=2'));
    expect(pageControl.pageField()).toHaveValue(9);
  });

  test('a page typed and never sent stays in the page field after the pager moves on', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=3`}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('9');

    await artGalleryPage.nextPage();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=4'));
    expect(pageControl.pageField()).toHaveValue(9);
  });

  test('the Per page field shows the address\'s size on Back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={`${Paths.artGallery}?gallery-size=16`} at={`${Paths.artGallery}?gallery-size=30`}/>);
    await artGallery.framesAppear();

    await appAddress.back();

    await waitFor(() => expect(pageControl.sizeField()).toHaveValue(16));
  });

  test('a size sent with Enter keeps the focus in the Per page field', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();
    await pageControl.typeSize('16');

    await pageControl.sendSizeWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=16'));
    expect(pageControl.sizeField()).toHaveFocus();
  });

  test('a page sent from Go by the keyboard keeps the focus on Go', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('3');
    await pageControl.tabToGo();

    await pageControl.sendFromGo();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=3'));
    await waitFor(() => expect(pageControl.goButton()).toHaveFocus());
  });

  test('a smaller per page sent with a page past the old last page shows that page while the wall is asked and once it answers', async () => {
    standInMuseums.aic.answersEveryPage(
      {
        ...museumResponses.aic.allArt,
        pagination: {...museumResponses.aic.allArt.pagination, total: 3000, limit: 30, total_pages: 100}
      });
    const tenPerPageArrives = standInMuseums.aic.holdsAllArt(
      {
        ...museumResponses.aic.allArt,
        pagination: {...museumResponses.aic.allArt.pagination, total: 3000, limit: 10, total_pages: 300}
      },
      {limit: 10, page: 200});
    render(<TestApp at={`${Paths.artGallery}?gallery-size=30`}/>);
    await artGallery.framesAppear();
    await pageControl.typeSize('10');
    await pageControl.typePage('200');

    await pageControl.sendWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=200'));
    expect(pageControl.pageField()).toHaveValue(200);
    tenPerPageArrives();
    await waitFor(() => expect(artGallery.loadingSign()).not.toBeInTheDocument());
    expect(pageControl.pageField()).toHaveValue(200);
  });

  test('a page is sent from an address whose size the Per page field would refuse', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-size=200`}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('3');

    await pageControl.go();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=3(&|$)/));
  });

  test('a size is sent from an address whose page the page field would refuse', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=0`}/>);
    await artGallery.framesAppear();
    await pageControl.typeSize('45');

    await pageControl.go();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-size=45(&|$)/));
  });

  test('a size is sent from an address whose page is past the last page', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=99999`}/>);
    await artGallery.framesAppear();
    await pageControl.typeSize('25');

    await pageControl.go();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-size=25(&|$)/));
  });

  test('a size is sent from a search that finds nothing', async () => {
    standInMuseums.aic.answersEveryPage({
      ...museumResponses.aic.allArt,
      data: [],
      pagination: {...museumResponses.aic.allArt.pagination, total: 0, total_pages: 0}
    });
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=zzzz`}/>);
    await artGallery.standIn('the museum answered with nothing');
    await pageControl.typeSize('10');

    await pageControl.sendSizeWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-size=10(&|$)/));
  });

  test('a page past the end at the size sent with it goes to the last page of that size', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();
    await pageControl.typeSize('100');
    await pageControl.typePage('2000');

    await pageControl.go();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-size=100(&|$)/));
    expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=10(&|$)/);
  });

  test('a size that puts the reader\'s page past the end goes to the last page', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=50`}/>);
    await artGallery.framesAppear();
    await pageControl.typeSize('100');

    await pageControl.go();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-size=100(&|$)/));
    expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=10(&|$)/);
  });

  test('the page field shows the page the pager moved to, after a page sent with Enter', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=2`}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('3');
    await pageControl.sendWithEnter();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=3(&|$)/));

    await artGalleryPage.nextPage();

    await waitFor(() => expect(pageControl.pageField()).toHaveValue(4));
  });

  test('the page field shows the page before on Back between two pages sent with Enter', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-page=2`}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('3');
    await pageControl.sendWithEnter();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=3(&|$)/));
    await pageControl.typePage('4');
    await pageControl.sendWithEnter();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=4(&|$)/));

    await appAddress.back();

    await waitFor(() => expect(pageControl.pageField()).toHaveValue(3));
    expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=3(&|$)/);
  });

  test('the focus stays on the Per page field for a reader who tabs there straight after sending a page with Enter', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    const nextPageArrives = standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt, {limit: limits.record, page: 2});
    render(<TestApp at={Paths.artGallery}/>);
    await artGallery.framesAppear();
    await pageControl.typePage('2');

    await pageControl.sendWithEnterThenTab();

    await artGallery.loadingSignAppears();
    nextPageArrives();
    await waitFor(() => expect(artGallery.loadingSign()).not.toBeInTheDocument());
    expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=2(&|$)/);
    expect(pageControl.sizeField()).toHaveFocus();
  });

  test('the focus stays where the reader moved it when the museum\'s answer moves the page sent', async () => {
    standInMuseums.aic.holdsAllArt(museumResponses.aic.allArt);
    const wallArrives = standInMuseums.aic.holdsAllArt(
      museumResponses.aic.allArt, {limit: museumResponses.aic.allArt.pagination.limit, page: 99999}
    );
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-size=${museumResponses.aic.allArt.pagination.limit}`}/>);
    await artGallery.loadingSignAppears();
    await pageControl.typePage('99999');
    await pageControl.sendWithEnter();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=99999(&|$)/));
    await search.bar.moveInto();

    wallArrives();

    await waitFor(() => expect(pageControl.pageField()).toHaveValue(museumResponses.aic.allArt.pagination.total_pages));
    expect(search.bar.query()).toHaveFocus();
  });

  describe('changing the number of elements', () => {
    it('should allow the user to change the elements per page', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={Paths.artGallery}/>);
      await artGallery.framesAppear();

      await pageControl.typeSize('45');
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=45'));
    });

    test('a page size sent hangs that many works', async () => {
      const {pagination, data: [first, second]} = museumResponses.aic.allArt;
      const inTwos = {...pagination, limit: 2, total_pages: Math.ceil(pagination.total / 2)};
      standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
      standInMuseums.aic.answersAllArt({
        ...museumResponses.aic.allArt,
        pagination: inTwos, data: [first, second]
      }, {limit: 2, page: 1});
      render(<TestApp at={Paths.artGallery}/>);
      await artGallery.framesAppear();

      await pageControl.typeSize('2');
      await pageControl.go();

      await waitFor(() => expect(artGallery.frames()).toHaveLength(2));
    });
  });
});
