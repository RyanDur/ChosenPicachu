import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {
  clevelandArtOptions,
  clevelandArtResponse,
  clevelandPieceResponse,
  clevelandPrintOnlyResponse,
  fromClevelandArt,
  fromClevelandPrintOnly,
  fromClevelandToPiece,
  options,
  setupClevelandAllArtResponse
} from '@components/museums/__test_support';
import {collections} from '@components/museums';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';

describe('art from Cleveland', () => {
  describe('a page of works', () => {
    test('turns a Cleveland page of works into art', async () => {
      allRequests.answerWith(JSON.stringify(clevelandArtResponse));

      const actual = await collections.pageOfWorks({page: 1, size: 8, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandArt);
    });

    test('asks Cleveland for the works after the first page', async () => {
      setupClevelandAllArtResponse(clevelandArtResponse, {limit: 8, page: 2});

      const actual = await collections.pageOfWorks({page: 2, size: 8, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandArt);
    });

    test('asks Cleveland for the works matching a search term', async () => {
      setupClevelandAllArtResponse(clevelandArtResponse, {limit: 8, page: 1, search: 'rad'});

      const actual = await collections.pageOfWorks({page: 1, size: 8, search: 'rad', museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandArt);
    });
  });

  describe('one piece', () => {
    test('turns a Cleveland piece into art', async () => {
      allRequests.answerWith(JSON.stringify(clevelandPieceResponse));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandToPiece);
    });

    test('pictures a piece from its print when Cleveland has no web image', async () => {
      allRequests.answerWith(JSON.stringify(clevelandPrintOnlyResponse));

      const actual = await collections.work({id: fromClevelandPrintOnly.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandPrintOnly);
    });

    test('names no artist when Cleveland has no creator and no tombstone', async () => {
      const {tombstone: _, ...untold} = clevelandPieceResponse.data;
      allRequests.answerWith(JSON.stringify({data: {...untold, creators: []}}));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });

    test('names the artist from the creators that have a description', async () => {
      const creators = [{description: 'Ana'}, {description: ''}, {description: null}, {}, {description: 'Bo'}];
      allRequests.answerWith(JSON.stringify({data: {...clevelandPieceResponse.data, creators}}));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('artistInfo', 'Ana, Bo');
    });

    test('leaves the srcset out when Cleveland gives no image a width', async () => {
      const url = faker.internet.url();
      const images = {web: {url, width: ''}, print: {url}};
      allRequests.answerWith(JSON.stringify({data: {...clevelandPieceResponse.data, images}}));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('picture', {src: url});
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of Cleveland's answer", async () => {
      allRequests.answerWith(JSON.stringify(clevelandArtOptions));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(options);
    });

    test('asks Cleveland for as many suggestions as it was told', async () => {
      const countsAsked = requestLog.asked(({searchParams}) => searchParams.get('limit'));
      allRequests.answerWith(JSON.stringify(clevelandArtOptions));

      await collections.suggestions({search, count: 3, museum: Museum.CLEVELAND}).orNull();

      expect(countsAsked).toEqual(['3']);
    });
  });
});
