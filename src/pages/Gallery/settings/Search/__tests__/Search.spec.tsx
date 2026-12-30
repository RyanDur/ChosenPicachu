import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {render, waitFor} from '@testing-library/react';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';
import {Paths} from '@navigation';
import {museumResponses, standInMuseums} from '@components/museums/__test_support';
import {artGallery} from '@pages/Gallery/ArtGallery/__test_support';
import {limits} from '@pages/Gallery/limits';
import {galleryNav} from '@pages/Gallery/GalleryNav/__test_support';
import {search} from '@pages/Gallery/settings/Search/__test_support';
import {HTTPError} from '@transport';

describe('search', () => {
  test('words typed and never sent stay in the search on Back', async () => {
    standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
    render(<TestApp cameFrom={`${Paths.artGallery}?gallery-search=tulips`} at={`${Paths.artGallery}?gallery-search=roses`}/>);
    await artGallery.framesAppear();
    await search.bar.type(' and lilies');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=tulips'));
    expect(search.bar.query()).toHaveValue('roses and lilies');
  });

  const searchWord = faker.lorem.word().toUpperCase();
  beforeEach(() => {
    allRequests.answerWith(JSON.stringify(museumResponses.aic.suggestionsFor([searchWord])));
  });

  it('the search field holds the word searched for, 100% and all', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=100%25`}/>);

    await waitFor(() => expect(search.bar.query()).toHaveValue('100%'));
  });

  it('puts the searched word in the url', async () => {
    render(<TestApp at={Paths.artGallery}/>);

    await search.bar.type('A');
    await search.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=A'));
    expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.artGallery}$`));
  });

  it('a searched phrase holding an ampersand reads whole in the search field', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=rock%20%26%20roll`}/>);

    await waitFor(() => expect(search.bar.query()).toHaveValue('rock & roll'));
  });

  it('a searched phrase holding an ampersand goes whole into the url', async () => {
    render(<TestApp at={Paths.artGallery}/>);

    await search.bar.type('rock & roll');
    await search.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/[?&]gallery-search=rock\+%26\+roll(&|$)/));
  });

  it('sending the search already shown keeps the reader on their page', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=cats&gallery-page=5`}/>);
    await waitFor(() => expect(search.bar.query()).toHaveValue('cats'));

    await search.bar.submit();

    expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=5(&|$)/);
  });

  it('a word added to the searched word searches for both', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}&gallery-search=cat`}/>);

    await search.bar.type('s');
    await search.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=cats'));
  });

  it('the keyboard walks from the query to reset, then submit', async () => {
    render(<TestApp at={Paths.artGallery}/>);
    await search.bar.type('a');

    await search.bar.focusMovesOn();
    expect(search.bar.resetButton()).toHaveFocus();

    await search.bar.focusMovesOn();
    expect(search.bar.submitButton()).toHaveFocus();
  });

  it('a search keeps the museum it was made on', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

    await search.bar.type('a');
    await search.bar.submit();

    expect(appAddress.search()).toHaveTextContent('gallery-tab=aic');
  });

  test('a new search opens on its first page', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=40`}/>);

    await search.bar.type('lilies');
    await search.bar.submit();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));
    expect(appAddress.search()).toHaveTextContent(/gallery-page=1(&|$)/);
  });

  it('should be able to reset the query', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-search=cat&gallery-tab=aic`}/>);

    await search.bar.reset();

    await waitFor(() => expect(appAddress.search()).not.toHaveTextContent('search'));
    expect(appAddress.search()).toHaveTextContent('gallery-tab=aic');
  });

  it('a reset over words never sent keeps the reader on their page', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=40`}/>);
    await search.bar.type('lil');

    await search.bar.reset();

    expect(appAddress.search()).toHaveTextContent('gallery-page=40');
  });

  it('a reset empties the box', async () => {
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
    await search.bar.type('A');

    await search.bar.reset();

    expect(search.bar.query()).toHaveValue('');
  });

  describe('at a museum that answers every page', () => {
    const twoPagesFound = {
      ...museumResponses.aic.allArt,
      pagination: {...museumResponses.aic.allArt.pagination, total: 16, total_pages: 2}
    };
    const ofAllPages = `of ${museumResponses.aic.allArt.pagination.total_pages}`;

    test('a search sent with Enter keeps the focus in the search', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      standInMuseums.aic.answersAllArt(twoPagesFound, {limit: limits.record, page: 1, search: 'lilies'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=2`}/>);
      await artGallery.framesAppear();
      await search.bar.type('lilies');

      await search.bar.sendWithEnter();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 1 of 2'));
      expect(search.bar.query()).toHaveFocus();
    });

    test('a search emptied and sent with Enter shows every piece again from the first page', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      standInMuseums.aic.answersAllArt(twoPagesFound, {limit: limits.record, page: 2, search: 'roses'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=roses&gallery-page=2`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 2 of 2'));
      await search.bar.rubOut();

      await search.bar.sendWithEnter();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(appAddress.search()).not.toHaveTextContent('gallery-search');
    });

    test('a search emptied and sent with its button shows every piece again from the first page', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      standInMuseums.aic.answersAllArt(twoPagesFound, {limit: limits.record, page: 2, search: 'roses'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=roses&gallery-page=2`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 2 of 2'));
      await search.bar.rubOut();

      await search.bar.submit();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(appAddress.search()).not.toHaveTextContent('gallery-search');
    });

    test('an emptied search sent with Enter keeps the focus in the search', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      standInMuseums.aic.answersAllArt(twoPagesFound, {limit: limits.record, page: 1, search: 'roses'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=roses`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 1 of 2'));
      await search.bar.rubOut();

      await search.bar.sendWithEnter();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(search.bar.query()).toHaveFocus();
    });

    test('the reset button keeps a keyboard reader\'s focus after it clears a search', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      standInMuseums.aic.answersAllArt(twoPagesFound, {limit: limits.record, page: 1, search: 'lilies'});
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-search=lilies`}/>);
      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent('Page 1 of 2'));

      await search.bar.resetByKeyboard();

      await waitFor(() => expect(galleryNav.pagination()).toHaveTextContent(`Page 1 ${ofAllPages}`));
      expect(search.bar.query()).toHaveValue('');
      expect(search.bar.resetButton()).toHaveFocus();
    });

    test('one Back leaves the gallery after a reset over words never sent', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=2`}/>);
      await artGallery.framesAppear();
      await search.bar.type('lil');
      await search.bar.reset();

      await appAddress.back();

      await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    });

    test('one Back leaves the gallery after Enter in a search with nothing to clear', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
      await artGallery.framesAppear();
      await search.bar.sendWithEnter();

      await appAddress.back();

      await waitFor(() => expect(appAddress.path()).toHaveTextContent(/^\/$/));
    });

    test('Enter in a search with nothing to clear keeps the reader on their page', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic&gallery-page=3`}/>);
      await artGallery.framesAppear();

      await search.bar.sendWithEnter();

      expect(appAddress.search()).toHaveTextContent(/[?&]gallery-page=3(&|$)/);
      expect(galleryNav.pagination()).toHaveTextContent('Page 3 of');
    });

    test('the search shows the address\'s words on Back and then Forward from a search sent with Enter', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`}/>);
      await artGallery.framesAppear();
      await search.bar.type('lilies');
      await search.bar.sendWithEnter();
      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=lilies'));

      await appAddress.back();
      await waitFor(() => expect(search.bar.query()).toHaveValue(''));
      await appAddress.forward();

      await waitFor(() => expect(search.bar.query()).toHaveValue('lilies'));
    });

    test('the search shows the words before on Back between two searches sent with Enter', async () => {
      standInMuseums.aic.answersEveryPage(museumResponses.aic.allArt);
      render(<TestApp cameFrom={Paths.home} at={`${Paths.artGallery}?gallery-tab=aic`}/>);
      await artGallery.framesAppear();
      await search.bar.type('roses');
      await search.bar.sendWithEnter();
      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=roses'));
      await search.bar.rubOut();
      await search.bar.type('tulips');
      await search.bar.sendWithEnter();
      await waitFor(() => expect(appAddress.search()).toHaveTextContent('gallery-search=tulips'));

      await appAddress.back();

      await waitFor(() => expect(search.bar.query()).toHaveValue('roses'));
      expect(appAddress.search()).toHaveTextContent('gallery-search=roses');
    });
  });

  describe('with the clock held', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should give suggestions for completion', async () => {
      const heldSearch = search.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}`}/>);

      await heldSearch.type(searchWord);
      await heldSearch.pauseEnds();

      await waitFor(() => expect(heldSearch.suggestions()).toHaveTextContent(searchWord));
    });

    it('a title the museum suggests twice is offered once', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.aic.suggestionsFor([searchWord, searchWord])));
      const heldSearch = search.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}`}/>);

      await heldSearch.type(searchWord);
      await heldSearch.pauseEnds();

      await waitFor(() => expect(heldSearch.offered().filter(title => title === searchWord)).toHaveLength(1));
    });

    it("a museum that refuses the new word clears the old word's suggestions", async () => {
      const heldSearch = search.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=${Museum.AIC}`}/>);
      await heldSearch.type(searchWord);
      await heldSearch.pauseEnds();
      await waitFor(() => expect(heldSearch.suggestions()).toHaveTextContent(searchWord));
      allRequests.answerWith(HTTPError.SERVER_ERROR, 500);

      await heldSearch.type('X');
      await heldSearch.pauseEnds();

      await waitFor(() => expect(heldSearch.suggestions()).toBeEmptyDOMElement());
    });

    it('a word asks the museum for suggestions once, and not again while it stands', async () => {
      const suggestionsAsked = requestLog.asked(asked => asked.href.includes('suggest_autocomplete_all') ? asked.href : null);
      const heldSearch = search.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);
      await heldSearch.type(searchWord);
      await heldSearch.pauseEnds();
      await waitFor(() => expect(heldSearch.suggestions()).toHaveTextContent(searchWord));

      await heldSearch.pauseEnds();

      expect(suggestionsAsked).toHaveLength(1);
    });

    it('a word asks the museum for five suggestions', async () => {
      const countsAsked = requestLog.asked(({searchParams}) => searchParams.has('query[term][title]') ? searchParams.get('limit') : null);
      const heldSearch = search.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

      await heldSearch.type(searchWord);
      await heldSearch.pauseEnds();

      await waitFor(() => expect(countsAsked).toEqual(['5']));
    });

    it("the page gives up on an old word's answer, so it cannot land over the new word's suggestions", async () => {
      const wordsAsked = requestLog.asked(asked => asked.searchParams.get('query[term][title]'));
      const monk = standInMuseums.aic.holdsSuggestions('mon', museumResponses.aic.suggestionsFor(['MONK']));
      const monet = standInMuseums.aic.holdsSuggestions('monet', museumResponses.aic.suggestionsFor(['MONET']));
      const heldSearch = search.held();
      render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

      await heldSearch.type('mon');
      await heldSearch.pauseEnds();
      await waitFor(() => expect(wordsAsked).toContain('mon'));
      await heldSearch.type('et');
      await heldSearch.pauseEnds();
      await waitFor(() => expect(wordsAsked).toContain('monet'));
      monet.arrives();
      await waitFor(() => expect(heldSearch.suggestions()).toHaveTextContent('MONET'));
      monk.arrives();

      expect(await monk.served).toEqual({aborted: true});
      expect(wordsAsked).toEqual(['mon', 'monet']);
      expect(heldSearch.suggestions()).toHaveTextContent('MONET');
      expect(heldSearch.suggestions()).not.toHaveTextContent('MONK');
    });
  });
});
