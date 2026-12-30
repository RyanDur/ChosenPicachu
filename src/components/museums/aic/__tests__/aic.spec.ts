import {allRequests} from '@__test_support/allRequests';
import {museumResponses, museumArt, standInMuseums, suggestedTitles} from '@components/museums/__test_support';
import {collections} from '@components/museums';
import {Museum} from '@components/museums/museum';
import {faker} from '@faker-js/faker';

describe('art from AIC', () => {
  const pieceResponse = museumResponses.aic.pieceAnswer();

  describe('a page of works', () => {
    test('turns an AIC page of works into art', async () => {
      standInMuseums.aic.answersAllArt(museumResponses.aic.allArt, {limit: 12, page: 1});

      const actual = await collections.pageOfWorks({page: 1, size: 12, museum: Museum.AIC}).orNull();

      expect(actual).toEqual(museumArt.aic.wall);
    });

    test('asks AIC for the works matching a search term', async () => {
      standInMuseums.aic.answersAllArt(museumResponses.aic.allArt, {limit: 12, page: 1, search: 'rad'});

      const actual = await collections.pageOfWorks({page: 1, size: 12, search: 'rad', museum: Museum.AIC}).orNull();

      expect(actual).toEqual(museumArt.aic.wall);
    });
  });

  describe('one piece', () => {
    test('turns a full AIC piece into art, picture, srcset and alt text', async () => {
      allRequests.answerWith(JSON.stringify(pieceResponse));

      const actual = await collections.work({id: String(pieceResponse.data.id), museum: Museum.AIC}).orNull();

      expect(actual).toEqual(museumArt.aic.pieceFrom(pieceResponse));
    });

    test('describes an AIC piece by its terms when AIC sends no thumbnail', async () => {
      const undescribed = {...pieceResponse.data, thumbnail: null, term_titles: ['graphite', 'pastel']};
      allRequests.answerWith(JSON.stringify(museumResponses.aic.pieceAnswer(undescribed)));

      const actual = await collections.work({id: String(undescribed.id), museum: Museum.AIC}).orNull();

      expect(actual).toHaveProperty('altText', 'graphite pastel');
    });

    test('an AIC piece without an image has no picture and no srcset', async () => {
      const withoutImage = museumResponses.aic.pieceAnswer({...pieceResponse.data, image_id: null});
      allRequests.answerWith(JSON.stringify(withoutImage));

      const actual = await collections.work({id: String(withoutImage.data.id), museum: Museum.AIC}).orNull();

      expect(actual?.picture).toBeUndefined();
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of AIC's autocomplete", async () => {
      allRequests.answerWith(JSON.stringify(museumResponses.aic.suggestions));

      const actual = await collections.suggestions({
        search, count: suggestedTitles.length, museum: Museum.AIC
      }).orNull();

      expect(actual).toEqual(suggestedTitles);
    });
  });
});
