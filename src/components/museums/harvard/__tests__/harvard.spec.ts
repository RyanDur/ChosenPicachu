import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {server} from '@__test_support/server';
import {http, HttpResponse} from 'msw';
import {
  fromHarvardArt,
  harvardArtOptions,
  harvardArtResponse,
  harvardPiece,
  harvardPieceResponse,
  options
} from '@components/museums/__test_support';
import {collections} from '@components/museums';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';
import {environment} from '@transport';

describe('art from Harvard', () => {
  describe('a page of works', () => {
    test('turns a Harvard page of works into art', async () => {
      allRequests.answerWith(JSON.stringify(harvardArtResponse));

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
      allRequests.answerWith(JSON.stringify(harvardPieceResponse));

      const actual = await collections.work({id: harvardPiece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(harvardPiece);
    });

    test('names no artist when Harvard credits none', async () => {
      allRequests.answerWith(JSON.stringify({...harvardPieceResponse, people: []}));

      const actual = await collections.work({id: harvardPiece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of Harvard's answer", async () => {
      allRequests.answerWith(JSON.stringify(harvardArtOptions));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(options);
    });

    test('asks Harvard for as many suggestions as it was told', async () => {
      const countsAsked = requestLog.asked(({searchParams}) => searchParams.get('size'));
      allRequests.answerWith(JSON.stringify(harvardArtOptions));

      await collections.suggestions({search, count: 3, museum: Museum.HARVARD}).orNull();

      expect(countsAsked).toEqual(['3']);
    });
  });
});
