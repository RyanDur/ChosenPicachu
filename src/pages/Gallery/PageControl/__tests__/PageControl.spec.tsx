import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {aicArtResponse} from '@pages/Gallery/__test_support/fixtures';
import {Paths} from '@navigation';
import {heldAICAllArtResponse, setupAICEveryPage, galleryWall} from '@pages/Gallery/__test_support';
import {pageControl} from '@pages/Gallery/PageControl/__test_support';

describe('The page controls', () => {
  describe('going to a specific page', () => {
    test('after going to a page, the page field holds that page', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      await galleryWall.framesAppear();

      await pageControl.typePage('3');
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=3'));
      expect(pageControl.pageField()).toHaveValue(3);
    });

    test('changing only the page size keeps the page the nav walked to', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      await galleryWall.framesAppear();
      await pageControl.nextPage();
      await pageControl.pageFieldHolds(2);
      await pageControl.nextPage();
      await pageControl.pageFieldHolds(3);

      await pageControl.typeSize('45');
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=45'));
      expect(appAddress.search()).toHaveTextContent('gallery-page=3');
    });

    it('the page field will not go before the first', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      await galleryWall.framesAppear();

      await pageControl.typePage('0');

      expect(pageControl.pageField()).toBeInvalid();
    });

    test('should refuse a page past the highest a field can hold exactly', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      await galleryWall.framesAppear();

      await pageControl.typePage('9007199254740993');

      expect(pageControl.pageField()).toBeInvalid();
    });

    test('a page typed and then rubbed out leaves the page where the URL has it', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={`${Paths.artGallery}?gallery-page=4`}/>);
      await galleryWall.framesAppear();

      await pageControl.typePage('7');
      await pageControl.rubOutPage();
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=4'));
      expect(appAddress.search()).not.toHaveTextContent('gallery-page=7');
    });
  });

  test('a page rubbed out and sent a second time shows the address\'s page again', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=4`}/>);
    await galleryWall.framesAppear();
    await pageControl.rubOutPage();
    await pageControl.go();
    await waitFor(() => expect(pageControl.pageField()).toHaveValue(4));
    await pageControl.rubOutPage();

    await pageControl.go();

    await waitFor(() => expect(pageControl.pageField()).toHaveValue(4));
  });

  test('a size rubbed out and sent shows the address\'s size again', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-size=16`}/>);
    await galleryWall.framesAppear();
    await pageControl.rubOutSize();

    await pageControl.go();

    await waitFor(() => expect(pageControl.sizeField()).toHaveValue(16));
  });

  test('a page sent with Enter keeps the focus in the page field', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={`${Paths.artGallery}?gallery-page=3`}/>);
    await galleryWall.framesAppear();
    await pageControl.typePage('5');
    await pageControl.sendWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=5'));
    expect(pageControl.pageField()).toHaveFocus();
  });

  test('a page typed and never sent stays in the page field on Back', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp cameFrom={`${Paths.artGallery}?gallery-page=2`} at={`${Paths.artGallery}?gallery-page=3`}/>);
    await galleryWall.framesAppear();
    await pageControl.typePage('9');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=2'));
    expect(pageControl.pageField()).toHaveValue(9);
  });

  test('the Per page field shows the address\'s size on Back', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp cameFrom={`${Paths.artGallery}?gallery-size=16`} at={`${Paths.artGallery}?gallery-size=30`}/>);
    await galleryWall.framesAppear();

    await appAddress.back();

    await waitFor(() => expect(pageControl.sizeField()).toHaveValue(16));
  });

  test('a size sent with Enter keeps the focus in the Per page field', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={Paths.artGallery}/>);
    await galleryWall.framesAppear();
    await pageControl.typeSize('16');

    await pageControl.sendSizeWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=16'));
    expect(pageControl.sizeField()).toHaveFocus();
  });

  test('a page sent from Go by the keyboard keeps the focus on Go', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp at={Paths.artGallery}/>);
    await galleryWall.framesAppear();
    await pageControl.typePage('3');
    await pageControl.tabToGo();

    await pageControl.sendFromGo();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=3'));
    await waitFor(() => expect(pageControl.goButton()).toHaveFocus());
  });

  test('a smaller per page sent with a page past the old last page shows that page while the wall is asked and once it answers', async () => {
    setupAICEveryPage(
      {...aicArtResponse, pagination: {...aicArtResponse.pagination, total: 3000, limit: 30, total_pages: 100}});
    const tenPerPageArrives = heldAICAllArtResponse(
      {...aicArtResponse, pagination: {...aicArtResponse.pagination, total: 3000, limit: 10, total_pages: 300}},
      {limit: 10, page: 200});
    render(<TestApp at={`${Paths.artGallery}?gallery-size=30`}/>);
    await galleryWall.framesAppear();
    await pageControl.typeSize('10');
    await pageControl.typePage('200');

    await pageControl.sendWithEnter();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-page=200'));
    expect(pageControl.pageField()).toHaveValue(200);
    tenPerPageArrives();
    await waitFor(() => expect(galleryWall.loadingSign()).not.toBeInTheDocument());
    expect(pageControl.pageField()).toHaveValue(200);
  });

  describe('changing the number of elements', () => {
    it('should allow the user to change the elements per page', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={Paths.artGallery}/>);
      await galleryWall.framesAppear();

      await pageControl.typeSize('45');
      await pageControl.go();

      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-size=45'));
    });
  });
});
