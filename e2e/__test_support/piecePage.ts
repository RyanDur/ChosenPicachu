import {expect, type Locator, type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {maybe} from '@ryandur/sand';
import {routeToServer} from './routeToServer';
import {artInstitutePainting} from './artInstitutePainting';

const artInstitutePieceAddress = /\/aic\/\d+\?/;

export const piecePage = (page: Page) => {
  const piece = page.getByRole('figure');
  const heightOfThePicture = async (): Promise<number> =>
    maybe(await piece.getByRole('img', {includeHidden: true}).boundingBox()).map(({height}) => height).orElse(0);
  return {
    piece,
    pictureNamed: (name: string): Locator => piece.getByRole('img', {name, exact: true}),
    opensAPieceWhosePictureStopsHalfway: async (): Promise<void> => {
      const picture = readFileSync('scripts/lighthouse/fixtures/assets/vam-0-800.jpg');
      await page.route(artInstitutePieceAddress, route => route.fulfill({
        json: {data: artInstitutePainting.record}
      }));
      await routeToServer(page.context(), artInstitutePainting.pictures, (_, response) => {
        response.writeHead(200, {'content-type': 'image/jpeg', 'content-length': picture.length});
        response.write(picture.subarray(0, picture.length / 2));
      });
      await page.goto(`gallery/${artInstitutePainting.record.id}?gallery-tab=aic`, {waitUntil: 'commit'});
      await expect.poll(heightOfThePicture, 'the first half of the picture never came').toBeGreaterThan(0);
    },
    loadingSign: piece.getByRole('progressbar', {name: 'loading', exact: true})
  };
};
