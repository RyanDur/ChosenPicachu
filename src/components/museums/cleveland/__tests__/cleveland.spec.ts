import {allRequests} from '@__test_support/allRequests';
import {requestLog} from '@__test_support/requestLog';
import {museumResponses, museumArt, standInMuseums, suggestedTitles, siteCollections} from '@components/museums/__test_support';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';

describe('art from Cleveland', () => {
  describe('a page of works', () => {
    test('turns a Cleveland page of works into art', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.cleveland.allArt));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(museumArt.cleveland.wall);
    });

    test('counts the pages by the works asked for when Cleveland sends fewer', async () => {
      const {data, ...answer} = museumResponses.cleveland.allArt;
      allRequests.answerWith(JSON.stringify({...answer, data: data.slice(0, 3)}));

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('pagination', museumArt.cleveland.wall.pagination);
    });

    test('asks Cleveland for the works after the first page', async () => {
      standInMuseums.cleveland.answersAllArt(museumResponses.cleveland.allArt, {limit: 8, page: 2});

      const actual = await siteCollections.pageOfWorks({page: 2, size: 8, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(museumArt.cleveland.wall);
    });

    test('asks Cleveland for the works matching a search term', async () => {
      standInMuseums.cleveland.answersAllArt(museumResponses.cleveland.allArt, {limit: 8, page: 1, search: 'rad'});

      const actual = await siteCollections.pageOfWorks({page: 1, size: 8, search: 'rad', museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(museumArt.cleveland.wall);
    });
  });

  describe('one piece', () => {
    test('turns a Cleveland piece into art', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.cleveland.piece));

      const actual = await siteCollections.work({id: museumArt.cleveland.piece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(museumArt.cleveland.piece);
    });

    test('pictures a piece from its print when Cleveland has no web image', async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.cleveland.printOnly));

      const actual = await siteCollections
        .work({id: museumArt.cleveland.printOnly.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toEqual(museumArt.cleveland.printOnly);
    });

    test('names no artist when Cleveland has no creator and no tombstone', async () => {
      const {tombstone: _, ...untold} = museumResponses.cleveland.piece.data;
      allRequests.answerWith(JSON.stringify({data: {...untold, creators: []}}));

      const actual = await siteCollections.work({id: museumArt.cleveland.piece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).not.toHaveProperty('artistInfo');
    });

    test('names the artist from the creators that have a description', async () => {
      const creators = [{description: 'Ana'}, {description: ''}, {description: null}, {}, {description: 'Bo'}];
      allRequests.answerWith(JSON.stringify({data: {...museumResponses.cleveland.piece.data, creators}}));

      const actual = await siteCollections.work({id: museumArt.cleveland.piece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('artistInfo', 'Ana, Bo');
    });

    test('leaves the srcset out when Cleveland gives no image a width', async () => {
      const url = faker.internet.url();
      const images = {web: {url, width: ''}, print: {url}};
      allRequests.answerWith(JSON.stringify({data: {...museumResponses.cleveland.piece.data, images}}));

      const actual = await siteCollections.work({id: museumArt.cleveland.piece.id, museum: Museum.CLEVELAND}).orNull();

      expect(actual).toHaveProperty('picture', {src: url});
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of Cleveland's answer", async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.cleveland.suggestions));

      const actual = await siteCollections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.CLEVELAND
      }).orNull();

      expect(actual).toEqual(suggestedTitles);
    });

    test('asks Cleveland for as many suggestions as it was told', async () => {
      const countsAsked = requestLog.asked(({searchParams}) => searchParams.get('limit'));
      allRequests.answerWith(JSON.stringify(museumResponses.cleveland.suggestions));

      await siteCollections.suggestions({search, count: 3, museum: Museum.CLEVELAND}).orNull();

      expect(countsAsked).toEqual(['3']);
    });
  });
});
