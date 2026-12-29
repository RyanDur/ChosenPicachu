import {expect, type Locator, type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {maybe} from '@ryandur/sand';
import {answeredByAServer} from './answeredByAServer';
import {theArtInstitute} from './theArtInstitute';

const theArtInstitutesPieces = /\/aic\/\d+\?/;

export const piecePage = (page: Page) => {
  const piece = page.getByRole('figure');
  const heightOfThePicture = async (): Promise<number> =>
    maybe(await piece.getByRole('img', {includeHidden: true}).boundingBox()).map(({height}) => height).orElse(0);
  return {
    piece,
    pictureNamed: (name: string): Locator => piece.getByRole('img', {name, exact: true}),
    opensAPieceWhosePictureStopsHalfway: async (): Promise<void> => {
      const picture = readFileSync('scripts/lighthouse/fixtures/assets/vam-0-800.jpg');
      await page.route(theArtInstitutesPieces, route => route.fulfill({
        json: {data: theArtInstitute.aSundayOnLaGrandeJatte}
      }));
      await answeredByAServer(page.context(), theArtInstitute.pictures, (_, response) => {
        response.writeHead(200, {'content-type': 'image/jpeg', 'content-length': picture.length});
        response.write(picture.subarray(0, picture.length / 2));
      });
      await page.goto(`gallery/${theArtInstitute.aSundayOnLaGrandeJatte.id}?gallery-tab=aic`, {waitUntil: 'commit'});
      await expect.poll(heightOfThePicture, 'the first half of the picture never came').toBeGreaterThan(0);
    },
    loadingSign: piece.getByRole('progressbar', {name: 'loading', exact: true})
  };
};
