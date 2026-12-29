import {anyRequestRespondsWith} from '@__test_support/server';
import {
  aicArtOptions,
  aicArtResponse,
  anAICPieceResponse,
  fromAICArt,
  fromAICPiece,
  options
} from '@pages/Gallery/__test_support/fixtures';
import {collections} from '@pages/Gallery/museums';
import {Museum} from '@pages/Gallery/museum';
import {faker} from '@faker-js/faker';
import {setupAICAllArtResponse} from '@pages/Gallery/__test_support';

describe('art from AIC', () => {
  const pieceResponse = anAICPieceResponse();

  describe('a page of works', () => {
    test('turns an AIC page of works into art', async () => {
      setupAICAllArtResponse(aicArtResponse, {limit: 12, page: 1});

      const actual = await collections.pageOfWorks({page: 1, size: 12, museum: Museum.AIC}).orNull();

      expect(actual).toEqual(fromAICArt);
    });

    test('asks AIC for the works matching a search term', async () => {
      setupAICAllArtResponse(aicArtResponse, {limit: 12, page: 1, search: 'rad'});

      const actual = await collections.pageOfWorks({page: 1, size: 12, search: 'rad', museum: Museum.AIC}).orNull();

      expect(actual).toEqual(fromAICArt);
    });
  });

  describe('one piece', () => {
    test('turns a full AIC piece into art, picture, srcset and alt text', async () => {
      anyRequestRespondsWith(JSON.stringify(pieceResponse));

      const actual = await collections.work({id: String(pieceResponse.data.id), museum: Museum.AIC}).orNull();

      expect(actual).toEqual(fromAICPiece(pieceResponse));
    });

    test('an AIC piece without an image has no picture and no srcset', async () => {
      const withoutImage = anAICPieceResponse({...pieceResponse.data, image_id: null});
      anyRequestRespondsWith(JSON.stringify(withoutImage));

      const actual = await collections.work({id: String(withoutImage.data.id), museum: Museum.AIC}).orNull();

      expect(actual?.picture).toBeUndefined();
    });
  });

  describe('suggestions', () => {
    const search = faker.lorem.word();

    test("reads the suggestions out of AIC's autocomplete", async () => {
      anyRequestRespondsWith(JSON.stringify(aicArtOptions));

      const actual = await collections.suggestions({search, count: options.length, museum: Museum.AIC}).orNull();

      expect(actual).toEqual(options);
    });
  });
});
