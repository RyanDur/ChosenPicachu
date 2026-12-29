import {FreshBrowser} from '@__test_support/freshBrowser';
import {KeptGame, keptGames} from '../keptGames';

const changesTheGame = (browser: FreshBrowser, changed: (game: KeptGame) => KeptGame): void => {
  const page = browser.tab();
  keptGames.readFrom(page).map(({games}) => games.forEach(game => keptGames.writeTo(page, changed(game))));
};

const removesTheGames = (browser: FreshBrowser): void => {
  const page = browser.tab();
  keptGames.readFrom(page).map(({games}) => games.forEach(({id}) => keptGames.removeFrom(page, id)));
};

export const anotherTab = {changesTheGame, removesTheGames};
