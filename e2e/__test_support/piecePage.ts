import {expect, type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {maybe} from '@ryandur/sand';
import {answeredByAServer} from './answeredByAServer';

const theArtInstitutesPieces = /\/aic\/\d+\?/;
const theArtInstitutesPictures = /\/aic-image\/[^/]+\/full\//;

// api.artic.edu/api/v1/artworks/27992, read 2026-12-27
const aSundayOnLaGrandeJatte = {
  id: 27992,
  title: 'A Sunday on La Grande Jatte — 1884',
  image_id: '2d484387-2509-5e8e-2c43-22f9981972eb',
  artist_display: 'Georges Seurat (French, 1859–1891)',
  term_titles: ['oil on canvas', 'Pointillism'],
  thumbnail: {alt_text: 'Large painting of people in a crowded park, brushstrokes are dots.'}
};

export const piecePage = (page: Page) => {
  const piece = page.getByRole('figure');
  const heightOfThePicture = async (): Promise<number> =>
    maybe(await piece.getByRole('img', {includeHidden: true}).boundingBox()).map(({height}) => height).orElse(0);
  return {
    piece,
    opensAPieceWhosePictureStopsHalfway: async (): Promise<void> => {
      const picture = readFileSync('scripts/lighthouse/fixtures/assets/vam-0-800.jpg');
      await page.route(theArtInstitutesPieces, route => route.fulfill({json: {data: aSundayOnLaGrandeJatte}}));
      await answeredByAServer(page.context(), theArtInstitutesPictures, (_, response) => {
        response.writeHead(200, {'content-type': 'image/jpeg', 'content-length': picture.length});
        response.write(picture.subarray(0, picture.length / 2));
      });
      await page.goto(`gallery/${aSundayOnLaGrandeJatte.id}?gallery-tab=aic`, {waitUntil: 'commit'});
      await expect.poll(heightOfThePicture, 'the first half of the picture never came').toBeGreaterThan(0);
    },
    loadingSign: piece.getByRole('progressbar', {name: 'loading', exact: true})
  };
};
