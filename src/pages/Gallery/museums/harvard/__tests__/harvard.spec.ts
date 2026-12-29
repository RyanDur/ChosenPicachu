import {anyRequestRespondsWith, server, requestsAsked} from '@__test_support/server';
import {http, HttpResponse} from 'msw';
import {
  fromHarvardArt,
  harvardArtOptions,
  harvardArtResponse,
  harvardPiece,
  harvardPieceResponse,
  options
} from '@pages/Gallery/__test_support/fixtures';
import {collections} from '@pages/Gallery/museums';
import {Museum} from '@pages/Gallery/museum';
import {faker} from '@faker-js/faker';
import {environment} from '@transport';

describe('art from Harvard', () => {
  describe('a page of works', () => {
    test('turns a Harvard page of works into art', async () => {
      anyRequestRespondsWith(JSON.stringify(harvardArtResponse));

      const actual = await collections.pageOfWorks({page: 1, size: 12, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(fromHarvardArt);
    });

    test("puts the search term in Harvard's query", async () => {
      const asked: URL[] = [];
      server.use(http.get(environment.harvardDomain, ({request}) => {
        asked.push(new URL(request.url));
        return HttpResponse.json(harvardArtResponse);
      }));

      const actual = await collections.pageOfWorks({page: 1, size: 12, search: 'rad', museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(fromHarvardArt);
      expect(asked[0]?.searchParams.get('q')).toContain('(rad)');
    });
  });

  describe('one piece', () => {
    test('turns a Harvard piece into art', async () => {
      anyRequestRespondsWith(JSON.stringify(harvardPieceResponse));

      const actual = await collections.work({id: harvardPiece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(harvardPiece);
    });

    test('names no artist when Harvard credits none', async () => {
      anyRequestRespondsWith(JSON.stringify({...harvardPieceResponse, people: []}));

      const actual = await collections.work({id: harvardPiece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of Harvard's answer", async () => {
      anyRequestRespondsWith(JSON.stringify(harvardArtOptions));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(options);
    });

    test('asks Harvard for as many suggestions as it was told', async () => {
      const countsAsked = requestsAsked(({searchParams}) => searchParams.get('size'));
      anyRequestRespondsWith(JSON.stringify(harvardArtOptions));

      await collections.suggestions({search, count: 3, museum: Museum.HARVARD}).orNull();

      expect(countsAsked).toEqual(['3']);
    });
  });
});
