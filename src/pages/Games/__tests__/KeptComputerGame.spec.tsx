import {Paths} from '@navigation';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {removalQuestion} from '../Chess/__test_support/removalQuestion';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/kept';

const asWhite: KeptGame = {
  type: 'computer', level: 3, side: 'white', id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]
};

const opensTheDashboardWith = (game: KeptGame): void => {
  const browser = signIn.siteBrowser();
  keptGames.writeTo(browser.tab(), game);
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
  signIn.gamesAt(Paths.games, signIn.asItIs, browser);
};

describe('a kept game against the computer', () => {
  test('should be named for the player and the computer', async () => {
    opensTheDashboardWith(asWhite);

    await chessDashboard.boardsHeading();
    expect(await chessDashboard.headings()).toContain('You against the computer');
  });

  test('should be tagged with the computer’s level and the color played', async () => {
    opensTheDashboardWith({...asWhite, level: 6, side: 'black'});

    expect(await chessDashboard.tagsOfTheFirst('Your boards')).toEqual(['computer, level 6', 'black']);
  });

  test('should say it is the player’s move', async () => {
    opensTheDashboardWith(asWhite);

    expect(await chessDashboard.says('your move')).toBeVisible();
  });

  test('should say it is the computer’s move', async () => {
    opensTheDashboardWith({...asWhite, side: 'black'});

    expect(await chessDashboard.says('Computer to move')).toBeVisible();
  });

  test('should be removed from this browser only, and say so', async () => {
    opensTheDashboardWith(asWhite);

    await removalQuestion.asksAbout(0, 'Your boards');

    expect(await removalQuestion.shownForAComputerGame()).toBeVisible();
  });
});
