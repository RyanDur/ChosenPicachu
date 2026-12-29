import {anyRequestRespondsWith, requestsAsked} from '@__test_support/server';
import {
  clevelandArtOptions,
  clevelandArtResponse,
  clevelandPieceResponse,
  clevelandPrintOnlyResponse,
  fromClevelandArt,
  fromClevelandPrintOnly,
  fromClevelandToPiece,
  options
} from '@pages/Gallery/__test_support/fixtures';
import {setupClevelandAllArtResponse} from '@pages/Gallery/__test_support';
import {collections} from '@pages/Gallery/museums';
import {Museum} from '@pages/Gallery/museum';
import {faker} from '@faker-js/faker';

describe('art from Cleveland', () => {
  describe('a page of works', () => {
    test('turns a Cleveland page of works into art', async () => {
      anyRequestRespondsWith(JSON.stringify(clevelandArtResponse));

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
      anyRequestRespondsWith(JSON.stringify(clevelandPieceResponse));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandToPiece);
    });

    test('pictures a piece from its print when Cleveland has no web image', async () => {
      anyRequestRespondsWith(JSON.stringify(clevelandPrintOnlyResponse));

      const actual = await collections.work({id: fromClevelandPrintOnly.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(fromClevelandPrintOnly);
    });

    test('names no artist when Cleveland has no creator and no tombstone', async () => {
      const {tombstone: _, ...untold} = clevelandPieceResponse.data;
      anyRequestRespondsWith(JSON.stringify({data: {...untold, creators: []}}));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });

    test('names the artist from the creators that have a description', async () => {
      const creators = [{description: 'Ana'}, {description: ''}, {description: null}, {}, {description: 'Bo'}];
      anyRequestRespondsWith(JSON.stringify({data: {...clevelandPieceResponse.data, creators}}));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('artistInfo', 'Ana, Bo');
    });

    test('leaves the srcset out when Cleveland gives no image a width', async () => {
      const url = faker.internet.url();
      const images = {web: {url, width: ''}, print: {url}};
      anyRequestRespondsWith(JSON.stringify({data: {...clevelandPieceResponse.data, images}}));

      const actual = await collections.work({id: fromClevelandToPiece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('picture', {src: url});
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of Cleveland's answer", async () => {
      anyRequestRespondsWith(JSON.stringify(clevelandArtOptions));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(options);
    });

    test('asks Cleveland for as many suggestions as it was told', async () => {
      const countsAsked = requestsAsked(({searchParams}) => searchParams.get('limit'));
      anyRequestRespondsWith(JSON.stringify(clevelandArtOptions));

      await collections.suggestions({search, count: 3, museum: Museum.CLEVELAND}).orNull();

      expect(countsAsked).toEqual(['3']);
    });
  });
});
