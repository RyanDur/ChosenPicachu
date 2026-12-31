import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {server} from '@__test_support/server';
import {http, HttpResponse} from 'msw';
import {museumArt, museumResponses, suggestedTitles, siteCollections} from '@components/museums/__test_support';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';
import {environment} from '@transport';

describe('art from Harvard', () => {
  describe('a page of works', () => {
    test('turns a Harvard page of works into art', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.harvard.allArt));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 12, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(museumArt.harvard.wall);
    });

    test("puts the search term in Harvard's query", async () => {
      const asked: URL[] = [];
      server.use(http.get(environment.harvardDomain, ({request}) => {
        asked.push(new URL(request.url));
        return HttpResponse.json(museumResponses.harvard.allArt);
      }));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 12, search: 'rad', museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(museumArt.harvard.wall);
      expect(asked[0]?.searchParams.get('q')).toContain('(rad)');
    });
  });

  describe('one piece', () => {
    test('turns a Harvard piece into art', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.harvard.piece));

      const actual = await siteCollections.work({id: museumArt.harvard.piece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).toEqual(museumArt.harvard.piece);
    });

    test('names the artist when Harvard first lists whom the work is after', async () => {
      const people = [{role: 'Artist after', displayname: 'Ana'}, {role: 'Artist', displayname: 'Bo'}];
      allRequests.answerWith(JSON.stringify({...museumResponses.harvard.piece, people}));

      const actual = await siteCollections.work({id: museumArt.harvard.piece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).toHaveProperty('artistInfo', 'Bo');
    });

    test('names no artist when Harvard lists only whom the work is after', async () => {
      const people = [{role: 'Artist after', displayname: 'Ana'}];
      allRequests.answerWith(JSON.stringify({...museumResponses.harvard.piece, people}));

      const actual = await siteCollections.work({id: museumArt.harvard.piece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });

    test('names no artist when Harvard credits none', async () => {
      allRequests.answerWith(JSON.stringify({...museumResponses.harvard.piece, people: []}));

      const actual = await siteCollections.work({id: museumArt.harvard.piece.id, museum: Museum.HARVARD}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of Harvard's answer", async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.harvard.suggestions));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.HARVARD
      }).orNull();

      expect(actual).toEqual(suggestedTitles);
    });

    test('asks Harvard for as many suggestions as it was told', async () => {
      const countsAsked = requestLog.asked(({searchParams}) => searchParams.get('size'));
      allRequests.answerWith(JSON.stringify(museumResponses.harvard.suggestions));

      await siteCollections.suggestions({search, count: 3, museum: Museum.HARVARD}).orNull();

      expect(countsAsked).toEqual(['3']);
    });
  });
});
