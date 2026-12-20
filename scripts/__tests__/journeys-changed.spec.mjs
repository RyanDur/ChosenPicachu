import {journeysChanged} from '../playwright/journeysChanged.mjs';

const site = {
  'e2e/chess.e2e.ts': "import {expect} from '@playwright/test';\nimport {test} from './__test_support/journey';\nimport {\n  chessGame, playerSeat\n} from './__test_support';",
  'e2e/gallery.e2e.ts': "import {test} from './__test_support/journey';\nimport {galleryPage} from './__test_support';",
  'e2e/names.e2e.ts': "import {homeListing} from '../src/pages/Home/home-listing';",
  'e2e/__test_support/index.ts': "export {chessGame, type Square} from './chessGame';\nexport {playerSeat} from './playerSeat';\nexport {galleryPage} from './gallery';",
  'e2e/__test_support/journey.ts': "export {test} from '@playwright/test';",
  'e2e/__test_support/chessGame.ts': "import type {Page} from '@playwright/test';\nimport {point} from './point';",
  'e2e/__test_support/playerSeat.ts': '',
  'e2e/__test_support/gallery.ts': '',
  'e2e/__test_support/point.ts': "import places from './places.json';",
  'e2e/__test_support/places.json': '{}'
};

describe('the journeys a change touches', () => {
  test('should hold a journey that changed', () =>
    expect(journeysChanged(['e2e/gallery.e2e.ts'], site)).toEqual(['e2e/gallery.e2e.ts']));

  test('should hold the journeys that use a page object that changed, and no other', () =>
    expect(journeysChanged(['e2e/__test_support/playerSeat.ts'], site)).toEqual(['e2e/chess.e2e.ts']));

  test('should hold the journeys whose page object uses what changed', () =>
    expect(journeysChanged(['e2e/__test_support/places.json'], site)).toEqual(['e2e/chess.e2e.ts']));

  test('should hold every journey that uses a file they share', () =>
    expect(journeysChanged(['e2e/__test_support/journey.ts'], site)).toEqual(['e2e/chess.e2e.ts', 'e2e/gallery.e2e.ts']));

  test('should hold none when only the list of page objects changed', () =>
    expect(journeysChanged(['e2e/__test_support/index.ts'], site)).toEqual([]));

  test('should hold a journey that reads a file of the site that changed', () =>
    expect(journeysChanged(['src/pages/Home/home-listing.ts'], site)).toEqual(['e2e/names.e2e.ts']));

  test('should hold every journey when what runs them changed', () => {
    const runners = [
      'playwright.config.cjs', 'scripts/lighthouse/server.mjs', 'scripts/lighthouse/fixtures/rest.json', 'scripts/ssr.mjs',
      'scripts/playwright/journeysChanged.mjs', 'package-lock.json', 'package.json', '.nvmrc', 'patches/a.patch',
      'vite.config.cjs', '.github/workflows/checks.yml'
    ];
    const every = ['e2e/chess.e2e.ts', 'e2e/gallery.e2e.ts', 'e2e/names.e2e.ts'];

    expect(runners.map(runner => journeysChanged([runner], site))).toEqual(runners.map(() => every));
  });

  test('should hold none when nothing a journey uses changed', () =>
    expect(journeysChanged(['src/pages/Games/Chess/ChessClub.tsx'], site)).toEqual([]));
});
