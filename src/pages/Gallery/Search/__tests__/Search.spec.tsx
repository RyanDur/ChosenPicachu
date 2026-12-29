import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {anyRequestRespondsWith} from '@__test_support/server';
import {render, waitFor} from '@testing-library/react';
import {Museum} from '@pages/Gallery/museum';
import {faker} from '@faker-js/faker';
import {Paths} from '@navigation';
import {
  galleryWall,
  heldAICSuggestions,
  requestsAsked,
  setupAICAllArtResponse,
  setupAICEveryPage
} from '@pages/Gallery/__test_support';
import {limits} from '@pages/Gallery/limits';
import {galleryNav} from '@pages/Gallery/Nav/__test_support';
import {searchPage} from '@pages/Gallery/Search/__test_support';
import {aicArtResponse, aicSuggestionsOf} from '@pages/Gallery/__test_support/fixtures';
import {HTTPError} from '@transport';

describe('search', () => {
  test('words typed and never sent stay in the search on Back', async () => {
    setupAICEveryPage(aicArtResponse);
    render(<TestApp cameFrom={`${Paths.artGallery}?gallery-search=tulips`} at={`${Paths.artGallery}?gallery-search=roses`}/>);
    await galleryWall.framesAppear();
    await searchPage.bar.type(' and lilies');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=tulips'));
    expect(searchPage.bar.query()).toHaveValue('roses and lilies');
  });

  const searchWord = faker.lorem.word().toUpperCase();
  beforeEach(() => {
    anyRequestRespondsWith(JSON.stringify(aicSuggestionsOf([searchWord])));
  });

  it('the search field holds the word searched for, 100% and all', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=100%25`}/>);

    await waitFor(() => expect(searchPage.bar.query()).toHaveValue('100%'));
  });

  it('puts the searched word in the url', async () => {
    render(<TestApp at={Paths.artGallery}/>);

    await searchPage.bar.type('A');
    await searchPage.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=A'));
    expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.artGallery}$`));
  });

  it('a searched phrase holding an ampersand reads whole in the search field', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=rock%20%26%20roll`}/>);

    await waitFor(() => expect(searchPage.bar.query()).toHaveValue('rock & roll'));
  });

  it('a searched phrase holding an ampersand goes whole into the url', async () => {
    render(<TestApp at={Paths.artGallery}/>);

    await searchPage.bar.type('rock & roll');
    await searchPage.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-search=rock\+%26\+roll(&|$)/));
  });

  it('sending the search already shown keeps the reader on their page', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=cats&gallery-page=5`}/>);
    await waitFor(() => expect(searchPage.bar.query()).toHaveValue('cats'));

    await searchPage.bar.submit();

    expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=5(&|$)/);
  });

  it('a word added to the searched word searches for both', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=cat`}/>);

    await searchPage.bar.type('s');
    await searchPage.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=cats'));
  });

  it('the keyboard walks from the query to reset, then submit', async () => {
    render(<TestApp at={Paths.artGallery}/>);
    await searchPage.bar.type('a');

    await searchPage.bar.focusMovesOn();
    expect(searchPage.bar.resetButton()).toHaveFocus();

    await searchPage.bar.focusMovesOn();
    expect(searchPage.bar.submitButton()).toHaveFocus();
  });

  it('a search keeps the museum it was made on', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

    await searchPage.bar.type('a');
    await searchPage.bar.submit();

    expect(appAddress.search()).toHaveTextContent('gallery-tab=aic');
  });

  it('should be able to reset the query', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-search=cat&gallery-tab=aic`}/>);

    await searchPage.bar.reset();

    await waitFor(() => expect(appAddress.search()).not.toHaveTextContent('search'));
    expect(appAddress.search()).toHaveTextContent('gallery-tab=aic');
  });

  it('a reset over words never sent keeps the reader on their page', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=40`}/>);
    await searchPage.bar.type('lil');

    await searchPage.bar.reset();

    expect(appAddress.search()).toHaveTextContent('gallery-page=40');
  });

  it('a reset empties the box', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await searchPage.bar.type('A');

    await searchPage.bar.reset();

    expect(searchPage.bar.query()).toHaveValue('');
  });

  describe('at a museum that answers every page', () => {
    const twoPagesFound = {...aicArtResponse, pagination: {...aicArtResponse.pagination, total: 16, total_pages: 2}};
    const ofAllPages = `of ${aicArtResponse.pagination.total_pages}`;

    test('a search sent with Enter keeps the focus in the search', async () => {
      setupAICEveryPage(aicArtResponse);
      setupAICAllArtResponse(twoPagesFound, {limit: limits.record, page: 1, search: 'lilies'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=2`}/>);
      await galleryWall.framesAppear();
      await searchPage.bar.type('lilies');

      await searchPage.bar.sendWithEnter();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 1 of 2'));
      expect(searchPage.bar.query()).toHaveFocus();
    });

    test('a search emptied and sent with Enter shows every piece again from the first page', async () => {
      setupAICEveryPage(aicArtResponse);
      setupAICAllArtResponse(twoPagesFound, {limit: limits.record, page: 2, search: 'roses'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=roses&gallery-page=2`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 2 of 2'));
      await searchPage.bar.rubOut();

      await searchPage.bar.sendWithEnter();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(appAddress.search()).not.toHaveTextContent('gallery-search');
    });

    test('a search emptied and sent with its button shows every piece again from the first page', async () => {
      setupAICEveryPage(aicArtResponse);
      setupAICAllArtResponse(twoPagesFound, {limit: limits.record, page: 2, search: 'roses'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=roses&gallery-page=2`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 2 of 2'));
      await searchPage.bar.rubOut();

      await searchPage.bar.submit();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(appAddress.search()).not.toHaveTextContent('gallery-search');
    });

    test('an emptied search sent with Enter keeps the focus in the search', async () => {
      setupAICEveryPage(aicArtResponse);
      setupAICAllArtResponse(twoPagesFound, {limit: limits.record, page: 1, search: 'roses'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=roses`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 1 of 2'));
      await searchPage.bar.rubOut();

      await searchPage.bar.sendWithEnter();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(searchPage.bar.query()).toHaveFocus();
    });

    test('the reset button keeps a keyboard reader\'s focus after it clears a search', async () => {
      setupAICEveryPage(aicArtResponse);
      setupAICAllArtResponse(twoPagesFound, {limit: limits.record, page: 1, search: 'lilies'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=lilies`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 1 of 2'));

      await searchPage.bar.resetByKeyboard();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(searchPage.bar.query()).toHaveValue('');
      expect(searchPage.bar.resetButton()).toHaveFocus();
    });

    test('one Back leaves the gallery after a reset over words never sent', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=2`}/>);
      await galleryWall.framesAppear();
      await searchPage.bar.type('lil');
      await searchPage.bar.reset();

      await appAddress.back();

      await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    });

    test('one Back leaves the gallery after Enter in a search with nothing to clear', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
      await galleryWall.framesAppear();
      await searchPage.bar.sendWithEnter();

      await appAddress.back();

      await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    });

    test('Enter in a search with nothing to clear keeps the reader on their page', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
      await galleryWall.framesAppear();

      await searchPage.bar.sendWithEnter();

      expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=3(&|$)/);
      expect(galleryNav.pagination()).toHaveTextContent('Page 3 of');
    });

    test('the search shows the address\'s words on Back and then Forward from a search sent with Enter', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`}/>);
      await galleryWall.framesAppear();
      await searchPage.bar.type('lilies');
      await searchPage.bar.sendWithEnter();
      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));

      await appAddress.back();
      await waitFor(() => expect(searchPage.bar.query()).toHaveValue(''));
      await appAddress.forward();

      await waitFor(() => expect(searchPage.bar.query()).toHaveValue('lilies'));
    });

    test('the search shows the words before on Back between two searches sent with Enter', async () => {
      setupAICEveryPage(aicArtResponse);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`}/>);
      await galleryWall.framesAppear();
      await searchPage.bar.type('roses');
      await searchPage.bar.sendWithEnter();
      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=roses'));
      await searchPage.bar.rubOut();
      await searchPage.bar.type('tulips');
      await searchPage.bar.sendWithEnter();
      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=tulips'));

      await appAddress.back();

      await waitFor(() => expect(searchPage.bar.query()).toHaveValue('roses'));
      expect(appAddress.search()).toHaveTextContent('gallery-search=roses');
    });
  });

  describe('with the clock held', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should give suggestions for completion', async () => {
      const search = searchPage.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}`}/>);

      await search.type(searchWord);
      await search.pauseEnds();

      await waitFor(() => expect(search.suggestions()).toHaveTextContent(searchWord));
    });

    it('a title the museum suggests twice is offered once', async () => {
      anyRequestRespondsWith(JSON.stringify(aicSuggestionsOf([searchWord, searchWord])));
      const search = searchPage.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}`}/>);

      await search.type(searchWord);
      await search.pauseEnds();

      await waitFor(() => expect(search.offered().filter(title => title === searchWord)).toHaveLength(1));
    });

    it("a museum that refuses the new word clears the old word's suggestions", async () => {
      const search = searchPage.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}`}/>);
      await search.type(searchWord);
      await search.pauseEnds();
      await waitFor(() => expect(search.suggestions()).toHaveTextContent(searchWord));
      anyRequestRespondsWith(HTTPError.SERVER_ERROR, 500);

      await search.type('X');
      await search.pauseEnds();

      await waitFor(() => expect(search.suggestions()).toBeEmptyDOMElement());
    });

    it('a word asks the museum for suggestions once, and not again while it stands', async () => {
      const suggestionsAsked = requestsAsked(asked => asked.href.includes('suggest_autocomplete_all') ? asked.href : null);
      const search = searchPage.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
      await search.type(searchWord);
      await search.pauseEnds();
      await waitFor(() => expect(search.suggestions()).toHaveTextContent(searchWord));

      await search.pauseEnds();

      expect(suggestionsAsked).toHaveLength(1);
    });

    it("the page gives up on an old word's answer, so it cannot land over the new word's suggestions", async () => {
      const wordsAsked = requestsAsked(asked => asked.searchParams.get('query[term][title]'));
      const monk = heldAICSuggestions('mon', aicSuggestionsOf(['MONK']));
      const monet = heldAICSuggestions('monet', aicSuggestionsOf(['MONET']));
      const search = searchPage.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

      await search.type('mon');
      await search.pauseEnds();
      await waitFor(() => expect(wordsAsked).toContain('mon'));
      await search.type('et');
      await search.pauseEnds();
      await waitFor(() => expect(wordsAsked).toContain('monet'));
      monet.arrives();
      await waitFor(() => expect(search.suggestions()).toHaveTextContent('MONET'));
      monk.arrives();

      expect(await monk.served).toEqual({aborted: true});
      expect(wordsAsked).toEqual(['mon', 'monet']);
      expect(search.suggestions()).toHaveTextContent('MONET');
      expect(search.suggestions()).not.toHaveTextContent('MONK');
    });
  });
});
